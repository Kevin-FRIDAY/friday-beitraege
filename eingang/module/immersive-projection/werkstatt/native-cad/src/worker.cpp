#include <BRepAlgoAPI_Cut.hxx>
#include <BRepBuilderAPI_Transform.hxx>
#include <BRep_Builder.hxx>
#include <BRepCheck_Analyzer.hxx>
#include <BRepGProp.hxx>
#include <BRepPrimAPI_MakeBox.hxx>
#include <BRepPrimAPI_MakeCylinder.hxx>
#include <GProp_GProps.hxx>
#include <IFSelect_ReturnStatus.hxx>
#include <Interface_Static.hxx>
#include <STEPControl_Writer.hxx>
#include <STEPControl_StepModelType.hxx>
#include <Standard_Failure.hxx>
#include <TopoDS_Compound.hxx>
#include <TopoDS_Shape.hxx>
#include <gp_Ax1.hxx>
#include <gp_Ax2.hxx>
#include <gp_Dir.hxx>
#include <gp_Pnt.hxx>
#include <gp_Trsf.hxx>
#include <gp_Vec.hxx>
#include <nlohmann/json.hpp>
#include <algorithm>
#include <array>
#include <cmath>
#include <iostream>
#include <initializer_list>
#include <regex>
#include <set>
#include <stdexcept>
#include <string>

namespace {
using Json = nlohmann::json;
constexpr const char* kProtocol = "friday.cad/1";
constexpr std::size_t kMaxLineBytes = 1024 * 1024;
constexpr double kMaxDimensionMm = 100000.0;
constexpr std::size_t kMaxAssemblyParts = 100;

Json response(const std::string& id, const std::string& status, const std::string& summary) {
    return Json{{"protocol", kProtocol}, {"requestId", id}, {"status", status}, {"summary", summary}};
}

double positiveNumber(const Json& model, const char* key, double maximum = kMaxDimensionMm) {
    if (!model.contains(key) || !model[key].is_number())
        throw std::runtime_error(std::string("Missing numeric model field: ") + key);
    const double value = model[key].get<double>();
    if (!std::isfinite(value) || value <= 0.0 || value > maximum)
        throw std::runtime_error(std::string("Out-of-range model value: ") + key);
    return value;
}

double finiteCoordinate(const Json& value, const std::string& label) {
    if (!value.is_number()) throw std::runtime_error(label + " must contain numbers");
    const double number = value.get<double>();
    if (!std::isfinite(number) || std::abs(number) > kMaxDimensionMm)
        throw std::runtime_error(label + " contains an out-of-range coordinate");
    return number;
}

void allowOnly(const Json& model, const std::initializer_list<const char*>& keys) {
    for (auto it = model.begin(); it != model.end(); ++it) {
        bool allowed = false;
        for (const char* key : keys) if (it.key() == key) { allowed = true; break; }
        if (!allowed) throw std::runtime_error("Unsupported model field: " + it.key());
    }
}

TopoDS_Shape buildShape(const Json& model, Json& dimensions) {
    const std::string shape = model.value("shape", std::string());
    if (shape == "box") {
        allowOnly(model, {"shape", "widthMm", "depthMm", "heightMm"});
        const double w = positiveNumber(model, "widthMm");
        const double d = positiveNumber(model, "depthMm");
        const double h = positiveNumber(model, "heightMm");
        dimensions = {{"widthMm", w}, {"depthMm", d}, {"heightMm", h}};
        return BRepPrimAPI_MakeBox(w, d, h).Shape();
    }
    if (shape == "cylinder") {
        allowOnly(model, {"shape", "radiusMm", "heightMm"});
        const double r = positiveNumber(model, "radiusMm", kMaxDimensionMm / 2.0);
        const double h = positiveNumber(model, "heightMm");
        dimensions = {{"radiusMm", r}, {"heightMm", h}};
        return BRepPrimAPI_MakeCylinder(r, h).Shape();
    }
    if (shape == "plate_with_hole") {
        allowOnly(model, {"shape", "widthMm", "depthMm", "heightMm", "holeRadiusMm"});
        const double w = positiveNumber(model, "widthMm");
        const double d = positiveNumber(model, "depthMm");
        const double h = positiveNumber(model, "heightMm");
        const double r = positiveNumber(model, "holeRadiusMm", std::min(w, d) / 2.0);
        if (r >= std::min(w, d) / 2.0)
            throw std::runtime_error("holeRadiusMm must be smaller than half the smaller plate side");
        const TopoDS_Shape plate = BRepPrimAPI_MakeBox(w, d, h).Shape();
        const gp_Ax2 axis(gp_Pnt(w / 2.0, d / 2.0, -1.0), gp_Dir(0, 0, 1));
        const TopoDS_Shape cutter = BRepPrimAPI_MakeCylinder(axis, r, h + 2.0).Shape();
        BRepAlgoAPI_Cut cut(plate, cutter);
        cut.Build();
        if (!cut.IsDone() || cut.Shape().IsNull())
            throw std::runtime_error("Plate through-hole boolean cut failed");
        dimensions = {{"widthMm", w}, {"depthMm", d}, {"heightMm", h}, {"holeRadiusMm", r}};
        return cut.Shape();
    }
    throw std::runtime_error("Unsupported shape; use box, cylinder or plate_with_hole");
}

std::array<double, 3> vector3(const Json& value, const std::string& label) {
    if (!value.is_array() || value.size() != 3)
        throw std::runtime_error(label + " must be a three-number array");
    return {finiteCoordinate(value[0], label), finiteCoordinate(value[1], label),
            finiteCoordinate(value[2], label)};
}

TopoDS_Shape transformPart(const TopoDS_Shape& shape,
                           const std::array<double, 3>& position,
                           const std::array<double, 3>& rotationDeg) {
    constexpr double radians = 3.14159265358979323846 / 180.0;
    gp_Trsf rx, ry, rz, translation;
    rx.SetRotation(gp_Ax1(gp_Pnt(0, 0, 0), gp_Dir(1, 0, 0)), rotationDeg[0] * radians);
    ry.SetRotation(gp_Ax1(gp_Pnt(0, 0, 0), gp_Dir(0, 1, 0)), rotationDeg[1] * radians);
    rz.SetRotation(gp_Ax1(gp_Pnt(0, 0, 0), gp_Dir(0, 0, 1)), rotationDeg[2] * radians);
    translation.SetTranslation(gp_Vec(position[0], position[1], position[2]));
    const gp_Trsf combined = translation * rz * ry * rx;
    return BRepBuilderAPI_Transform(shape, combined, true).Shape();
}

struct BuiltModel {
    TopoDS_Shape shape;
    Json validation;
};

BuiltModel buildAssembly(const Json& model) {
    allowOnly(model, {"parts"});
    if (!model.contains("parts") || !model["parts"].is_array() ||
        model["parts"].empty() || model["parts"].size() > kMaxAssemblyParts)
        throw std::runtime_error("assembly.parts must contain between 1 and 100 parts");

    BRep_Builder builder;
    TopoDS_Compound compound;
    builder.MakeCompound(compound);
    std::set<std::string> ids;
    Json parts = Json::array();
    double totalVolume = 0.0;

    for (const Json& part : model["parts"]) {
        if (!part.is_object()) throw std::runtime_error("Each assembly part must be an object");
        allowOnly(part, {"id", "model", "positionMm", "rotationDeg"});
        const std::string id = part.value("id", std::string());
        if (!std::regex_match(id, std::regex("[A-Za-z0-9._-]{1,64}")) || !ids.insert(id).second)
            throw std::runtime_error("Assembly part IDs must be unique safe identifiers");
        if (!part.contains("model") || !part["model"].is_object() || !part.contains("positionMm"))
            throw std::runtime_error("Each part requires model and positionMm");
        const auto position = vector3(part["positionMm"], "positionMm");
        const auto rotation = part.contains("rotationDeg")
            ? vector3(part["rotationDeg"], "rotationDeg") : std::array<double, 3>{0.0, 0.0, 0.0};

        Json dimensions;
        const TopoDS_Shape raw = buildShape(part["model"], dimensions);
        const TopoDS_Shape placed = transformPart(raw, position, rotation);
        if (placed.IsNull() || !BRepCheck_Analyzer(placed).IsValid())
            throw std::runtime_error("Assembly part failed B-Rep validation: " + id);
        GProp_GProps properties;
        BRepGProp::VolumeProperties(placed, properties);
        const double volume = properties.Mass();
        if (!std::isfinite(volume) || volume <= 0.0)
            throw std::runtime_error("Assembly part has invalid volume: " + id);
        totalVolume += volume;
        builder.Add(compound, placed);
        parts.push_back({{"id", id}, {"shape", part["model"].value("shape", std::string())},
                         {"positionMm", position}, {"rotationDeg", rotation},
                         {"volumeMm3", volume}, {"dimensions", dimensions}});
    }

    if (!BRepCheck_Analyzer(compound).IsValid())
        throw std::runtime_error("Assembly compound failed B-Rep validation");
    return {compound, {{"brepValid", true}, {"partCount", parts.size()},
                       {"parts", parts}, {"summedPartVolumeMm3", totalVolume},
                       {"volumeNote", "Sum of individual part volumes; overlaps are not subtracted."},
                       {"units", "mm"}}};
}

Json process(const Json& request) {
    const std::string id = request.value("requestId", std::string());
    if (!std::regex_match(id, std::regex("[A-Za-z0-9._:-]{1,128}"))) throw std::runtime_error("Invalid requestId");
    if (request.value("protocol", std::string()) != kProtocol) throw std::runtime_error("Unsupported protocol");
    if (request.value("units", std::string()) != "mm") throw std::runtime_error("Only mm units are supported");
    const std::string operation = request.value("operation", std::string());
    const bool assemblyOperation = operation == "validate_assembly" || operation == "export_assembly_step_ap242";
    if (operation != "validate_shape" && operation != "export_step_ap242" && !assemblyOperation)
        throw std::runtime_error("Operation is not implemented by this worker");
    if (!request.contains("model") || !request["model"].is_object())
        throw std::runtime_error("model must be an object");

    TopoDS_Shape resultShape;
    Json validation;
    if (assemblyOperation) {
        BuiltModel assembly = buildAssembly(request["model"]);
        resultShape = assembly.shape;
        validation = assembly.validation;
    } else {
        Json dimensions;
        resultShape = buildShape(request["model"], dimensions);
        if (resultShape.IsNull() || !BRepCheck_Analyzer(resultShape).IsValid())
            throw std::runtime_error("Generated B-Rep failed validity checks");
        GProp_GProps properties;
        BRepGProp::VolumeProperties(resultShape, properties);
        const double volume = properties.Mass();
        if (!std::isfinite(volume) || volume <= 0.0)
            throw std::runtime_error("Generated solid has invalid volume");
        validation = {{"brepValid", true}, {"volumeMm3", volume},
            {"shape", request["model"].value("shape", std::string())},
            {"units", "mm"}, {"dimensions", dimensions}};
    }

    Json result = response(id, "passed", assemblyOperation
        ? "Valid multi-part B-Rep assembly created" : "Valid parametric B-Rep created");
    result["validation"] = validation;
    if (operation == "export_step_ap242" || operation == "export_assembly_step_ap242") {
        const std::string safeId = std::regex_replace(id, std::regex("[^A-Za-z0-9._-]"), "_");
        const std::string filename = "friday_" + safeId + ".step";
        if (!Interface_Static::SetCVal("write.step.schema", "AP242DIS"))
            throw std::runtime_error("Could not select STEP AP242 schema");
        STEPControl_Writer writer;
        if (writer.Transfer(resultShape, STEPControl_AsIs) != IFSelect_RetDone ||
            writer.Write(filename.c_str()) != IFSelect_RetDone)
            throw std::runtime_error("STEP AP242 export failed");
        result["summary"] = assemblyOperation
            ? "Validated multi-part assembly exported as STEP AP242"
            : "Valid parametric B-Rep exported as STEP AP242";
        result["artifacts"] = Json::array({{{"kind", "step-ap242"},
                                             {"fileName", filename}}});
    }
    return result;
}
}

int main() {
    std::string line;
    if (!std::getline(std::cin, line)) { std::cerr << "No JSONL request received\n"; return 2; }
    if (line.size() > kMaxLineBytes) { std::cerr << "Request exceeds size limit\n"; return 3; }
    std::string requestId;
    try {
        const Json request = Json::parse(line);
        if (request.is_object() && request.contains("requestId") && request["requestId"].is_string())
            requestId = request["requestId"].get<std::string>();
        std::cout << process(request).dump() << std::endl;
        return 0;
    } catch (const Standard_Failure& failure) {
        std::cout << response(requestId, "failed", std::string("OCCT error: ") + failure.GetMessageString()).dump() << std::endl;
        return 0;
    } catch (const std::exception& failure) {
        std::cout << response(requestId, "failed", failure.what()).dump() << std::endl;
        return 0;
    }
}
