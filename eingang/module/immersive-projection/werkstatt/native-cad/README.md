# Native CAD Kernel – Open CASCADE

This directory contains two native targets:
- friday_occt_smoke: deterministic 10 × 20 × 5 mm B-Rep creation, STEP write/read roundtrip, volume and bounding-box checks.
- friday_cad_worker: bounded JSONL worker for one parametric CAD primitive per request.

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

Run friday_cad_worker from a private job working directory. It reads one JSON line from stdin and writes one JSON response line to stdout. Protocol: friday.cad/1, units: mm.

Example validation request:

```json
{"protocol":"friday.cad/1","requestId":"demo-01","operation":"validate_shape","units":"mm","model":{"shape":"plate_with_hole","widthMm":120,"depthMm":80,"heightMm":8,"holeRadiusMm":10}}
```

Supported shapes: box, cylinder and plate_with_hole. Operations: validate_shape and export_step_ap242. The worker rejects unknown fields, invalid dimensions, unsupported operations and oversized input. STEP files are written only into the process working directory; the caller must create a unique private workspace and never expose a browser-controlled path.

## Validation status and limits

The host adapter tests use mocked child processes. They are not native geometry tests. The C++ targets must be built and exercised on the actual target Mac; until then, OCCT API/build compatibility and STEP export remain unverified.

The worker supports one primitive per request only. It is not yet a parametric feature tree, assembly engine, drawing generator, FEM/CFD solver or safety-certification system. It does not produce construction-ready or manufacturing-approved designs. Friday server integration, authenticated job management and workspace cleanup are not implemented.
