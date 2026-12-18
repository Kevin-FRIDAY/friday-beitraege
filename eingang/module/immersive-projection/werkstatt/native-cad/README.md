# Native CAD Kernel – Open CASCADE smoke test

This is the first native OCCT build target for the Friday workshop. It creates a deterministic 10 × 20 × 5 mm solid, validates its B-Rep, writes STEP, reads STEP back, then checks B-Rep validity, volume and bounding-box dimensions.

**It is a kernel integration smoke test, not yet the Friday CAD worker and not a structural/safety calculation.** It does not process user-supplied CAD files or expose arbitrary file paths.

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

If the Homebrew formula is available and its license/version are acceptable for the intended distribution:
```bash
brew install cmake opencascade nlohmann-json
```

If Homebrew does not provide a compatible OCCT build, use the official OCCT source/build instructions and do not mix arm64 and x86_64 libraries.

## Build and run

From this directory:
```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
cd build
./friday_occt_smoke
```

Success prints `status=passed` and creates `build/friday_occt_smoke.step`. The output is deliberately written only into the build directory.

## Acceptance checks

- OCCT package discovered by CMake
- Native build succeeds for the host architecture
- Source B-Rep passes `BRepCheck_Analyzer`
- STEP writer and reader both return `IFSelect_RetDone`
- At least one STEP root transfers
- Imported B-Rep is valid
- Imported volume is 1000 mm³ within 1e-5 relative tolerance
- Imported bounding box is 10 × 20 × 5 mm within 1e-5 mm

## Not implemented yet

- JSON-lines worker protocol and Node host integration
- Native parametric feature tree and assembly graph
- Import of untrusted user CAD files
- STEP AP242 PMI, assembly metadata and drawing generation
- glTF tessellation pipeline
- FEM/CFD solvers, material allowlists, standards checks or certified engineering review

The host-side JSONL protocol adapter is documented in WORKER-HOST.md and implemented in worker-host.js, with mocked protocol tests in worker-host.test.js. It is not connected to the smoke-test executable: the matching native JSONL worker and Friday server endpoint still need to be implemented.

The smoke test must be run on the actual target Mac. A source file in GitHub is not evidence that the local OCCT toolchain is installed or that the build has passed.
