#include <BRepAlgoAPI_Cut.hxx>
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
#include <TopoDS_Shape.hxx>
#include <gp_Ax2.hxx>
#include <gp_Dir.hxx>
#include <gp_Pnt.hxx>
#include <nlohmann/json.hpp>
#include <algorithm>
#include <initializer_list>
#include <cmath>
#include <iostream>
#include <regex>
#include <stdexcept>
#include <string>

namespace {
using Json = nlohmann::json;
constexpr const char* kProtocol = "friday.cad/1";
constexpr std::size_t kMaxLineBytes = 1024 * 1024;
constexpr double kMaxDimensionMm = 100000.0;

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

Json process(const Json& request) {
    const std::string id = request.value("requestId", std::string());
    if (!std::regex_match(id, std::regex("[A-Za-z0-9._:-]{1,128}"))) throw std::runtime_error("Invalid requestId");
    if (request.value("protocol", std::string()) != kProtocol) throw std::runtime_error("Unsupported protocol");
    if (request.value("units", std::string()) != "mm") throw std::runtime_error("Only mm units are supported");
    const std::string operation = request.value("operation", std::string());
    if (operation != "validate_shape" && operation != "export_step_ap242")
        throw std::runtime_error("Operation is not implemented by this worker");
    if (!request.contains("model") || !request["model"].is_object())
        throw std::runtime_error("model must be an object");

    Json dimensions;
    const TopoDS_Shape solid = buildShape(request["model"], dimensions);
    if (solid.IsNull() || !BRepCheck_Analyzer(solid).IsValid())
        throw std::runtime_error("Generated B-Rep failed validity checks");
    GProp_GProps properties;
    BRepGProp::VolumeProperties(solid, properties);
    const double volume = properties.Mass();
    if (!std::isfinite(volume) || volume <= 0.0) throw std::runtime_error("Generated solid has invalid volume");

    Json result = response(id, "passed", "Valid parametric B-Rep created");
    result["validation"] = {{"brepValid", true}, {"volumeMm3", volume},
        {"shape", request["model"].value("shape", std::string())}, {"units", "mm"}, {"dimensions", dimensions}};
    if (operation == "export_step_ap242") {
        const std::string safeId = std::regex_replace(id, std::regex("[^A-Za-z0-9._-]"), "_");
        const std::string filename = "friday_" + safeId + ".step";
        if (!Interface_Static::SetCVal("write.step.schema", "AP242DIS"))
            throw std::runtime_error("Could not select STEP AP242 schema");
        STEPControl_Writer writer;
        if (writer.Transfer(solid, STEPControl_AsIs) != IFSelect_RetDone ||
            writer.Write(filename.c_str()) != IFSelect_RetDone)
            throw std::runtime_error("STEP AP242 export failed");
        result["summary"] = "Valid parametric B-Rep exported as STEP AP242";
        result["artifacts"] = Json::array({{{"kind", "step-ap242"}, {"fileName", filename}}});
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
