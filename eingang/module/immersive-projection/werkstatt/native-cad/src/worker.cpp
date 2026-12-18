#include <BRepCheck_Analyzer.hxx>
#include <BRepGProp.hxx>
#include <BRepPrimAPI_MakeBox.hxx>
#include <GProp_GProps.hxx>
#include <IFSelect_ReturnStatus.hxx>
#include <Interface_Static.hxx>
#include <STEPControl_Writer.hxx>
#include <STEPControl_StepModelType.hxx>
#include <Standard_Failure.hxx>
#include <TopoDS_Shape.hxx>
#include <nlohmann/json.hpp>

#include <cmath>
#include <iostream>
#include <limits>
#include <regex>
#include <string>

namespace {
using Json = nlohmann::json;
constexpr const char* kProtocol = "friday.cad/1";
constexpr std::size_t kMaxLineBytes = 1024 * 1024;
constexpr double kMaxDimensionMm = 100000.0;

Json response(const std::string& id, const std::string& status,
              const std::string& summary) {
    return Json{{"protocol", kProtocol}, {"requestId", id},
                {"status", status}, {"summary", summary}};
}

double dimension(const Json& model, const char* key) {
    if (!model.contains(key) || !model[key].is_number()) {
        throw std::runtime_error(std::string("Missing numeric model field: ") + key);
    }
    const double value = model[key].get<double>();
    if (!std::isfinite(value) || value <= 0.0 || value > kMaxDimensionMm) {
        throw std::runtime_error(std::string("Out-of-range dimension: ") + key);
    }
    return value;
}

Json process(const Json& request) {
    std::string id = request.value("requestId", std::string());
    if (!std::regex_match(id, std::regex("[A-Za-z0-9._:-]{1,128}"))) {
        throw std::runtime_error("Invalid requestId");
    }
    if (request.value("protocol", std::string()) != kProtocol) {
        throw std::runtime_error("Unsupported protocol");
    }
    if (request.value("units", std::string()) != "mm") {
        throw std::runtime_error("Only mm units are supported");
    }
    const std::string operation = request.value("operation", std::string());
    if (operation != "validate_shape" && operation != "export_step_ap242") {
        throw std::runtime_error("Operation is not implemented by this worker");
    }
    if (!request.contains("model") || !request["model"].is_object()) {
        throw std::runtime_error("model must be an object");
    }
    const Json& model = request["model"];
    for (auto it = model.begin(); it != model.end(); ++it) {
        if (it.key() != "shape" && it.key() != "widthMm" &&
            it.key() != "depthMm" && it.key() != "heightMm") {
            throw std::runtime_error("Unsupported model field: " + it.key());
        }
    }
    if (model.value("shape", std::string()) != "box") {
        throw std::runtime_error("Only the parametric box primitive is currently supported");
    }

    const double width = dimension(model, "widthMm");
    const double depth = dimension(model, "depthMm");
    const double height = dimension(model, "heightMm");
    const TopoDS_Shape solid = BRepPrimAPI_MakeBox(width, depth, height).Shape();
    if (solid.IsNull() || !BRepCheck_Analyzer(solid).IsValid()) {
        throw std::runtime_error("Generated B-Rep failed validity checks");
    }

    GProp_GProps properties;
    BRepGProp::VolumeProperties(solid, properties);
    const double volume = properties.Mass();
    Json result = response(id, "passed", "Valid parametric box B-Rep created");
    result["validation"] = {{"brepValid", true}, {"volumeMm3", volume},
                            {"dimensionsMm", {width, depth, height}}};

    if (operation == "export_step_ap242") {
        std::string safeId = std::regex_replace(id, std::regex("[^A-Za-z0-9._-]"), "_");
        const std::string filename = "friday_" + safeId + ".step";
        if (!Interface_Static::SetCVal("write.step.schema", "AP242DIS")) {
            throw std::runtime_error("Could not select STEP AP242 schema");
        }
        STEPControl_Writer writer;
        if (writer.Transfer(solid, STEPControl_AsIs) != IFSelect_RetDone ||
            writer.Write(filename.c_str()) != IFSelect_RetDone) {
            throw std::runtime_error("STEP AP242 export failed");
        }
        result["summary"] = "Valid parametric box exported as STEP AP242";
        result["artifacts"] = Json::array({{{"kind", "step-ap242"},
                                             {"fileName", filename}}});
    }
    return result;
}
}

int main() {
    std::string line;
    if (!std::getline(std::cin, line)) {
        std::cerr << "No JSONL request received\\n";
        return 2;
    }
    if (line.size() > kMaxLineBytes) {
        std::cerr << "Request exceeds size limit\\n";
        return 3;
    }
    std::string requestId;
    try {
        const Json request = Json::parse(line);
        if (request.is_object() && request.contains("requestId") &&
            request["requestId"].is_string()) {
            requestId = request["requestId"].get<std::string>();
        }
        std::cout << process(request).dump() << std::endl;
        return 0;
    } catch (const Standard_Failure& failure) {
        Json out = response(requestId, "failed",
            std::string("OCCT error: ") + failure.GetMessageString());
        std::cout << out.dump() << std::endl;
        return 0;
    } catch (const std::exception& failure) {
        Json out = response(requestId, "failed", failure.what());
        std::cout << out.dump() << std::endl;
        return 0;
    }
}
