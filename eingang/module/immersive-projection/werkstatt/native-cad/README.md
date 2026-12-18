# Native CAD Kernel – Open CASCADE

This directory contains two native targets:
- `friday_occt_smoke`: deterministic 10 × 20 × 5 mm B-Rep creation, STEP write/read roundtrip, volume and bounding-box checks.
- `friday_cad_worker`: bounded JSONL worker for primitive validation, placed multi-part compounds and STEP AP242 export.

## Requirements

- macOS with Xcode Command Line Tools
- CMake 3.20+
- Open CASCADE installed for the same CPU architecture as the compiler
- nlohmann-json 3.10+
- C++17 compiler

Check the Mac first:

```bash
uname -m
xcode-select -p
clang++ --version
cmake --version
brew info opencascade
```

If compatible Homebrew formulae are available:

```bash
brew install cmake opencascade nlohmann-json
```

Do not mix arm64 and x86_64 libraries. If Homebrew does not provide a compatible OCCT build, follow the official OCCT source/build instructions.

## Build and smoke test

From this directory:

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
cd build
./friday_occt_smoke
```

The smoke test writes its STEP file inside the build directory.

## Worker protocol

Run `friday_cad_worker` from a private job working directory. It reads one JSON line from stdin and writes one JSON response line to stdout. Protocol: `friday.cad/1`, units: `mm`.

Single-part operations:
- `validate_shape`
- `export_step_ap242`

Supported primitives: `box`, `cylinder`, `plate_with_hole`.

Assembly operations:
- `validate_assembly`
- `export_assembly_step_ap242`

An assembly model contains 1–100 parts. Each part has a unique safe ID, a supported primitive model, a required `positionMm: [x,y,z]`, and optional `rotationDeg: [x,y,z]`. Rotations are about the part origin in X/Y/Z order; translation follows. Values are finite and bounded. The worker creates and validates each B-Rep, places it, and adds it to an OCCT compound.

Example assembly request:

```json
{
  "protocol": "friday.cad/1",
  "requestId": "demo-assembly",
  "projectId": "press-demo",
  "revision": 1,
  "operation": "validate_assembly",
  "units": "mm",
  "model": {
    "parts": [
      {"id":"base","model":{"shape":"box","widthMm":1000,"depthMm":800,"heightMm":100},"positionMm":[0,0,0]},
      {"id":"column-left","model":{"shape":"box","widthMm":100,"depthMm":100,"heightMm":1600},"positionMm":[0,0,100]},
      {"id":"cylinder","model":{"shape":"cylinder","radiusMm":90,"heightMm":500},"positionMm":[500,400,1700]}
    ]
  }
}
```

The response reports per-part primitive, dimensions, placement and volume, plus the sum of part volumes. Overlapping volumes are not subtracted; this sum is not a mass, fit or safety calculation. STEP export writes into the worker's current private working directory. The caller must create a unique private workspace and never expose a browser-controlled path.

## Validation status and limits

The host adapter tests use mocked child processes. They are not native geometry tests. The C++ targets must be built and exercised on the actual target Mac; until then, OCCT API/build compatibility and STEP export remain unverified.

Assemblies are currently compounds of placed primitive solids. There are no mating constraints, feature history, parametric dependencies, named STEP component metadata, engineering drawings, FEM/CFD solver or safety-certification system. This does not produce construction-ready or manufacturing-approved designs. Friday server integration, authenticated job management and workspace cleanup are not implemented.
