# Native CAD Worker Host Adapter

worker-host.js is a dependency-free Node.js host-side protocol adapter for the native OCCT JSONL worker (friday_cad_worker).

## Security boundary
- The executable path comes only from trusted Friday server configuration and must be absolute.
- Browser requests cannot choose executables, arguments, working directories, environment variables, or file paths.
- Process creation uses spawn with shell disabled and no arguments.
- Requests are allowlisted by protocol version, operation, identifiers, revision, explicit millimetre units, primitive type and primitive fields.
- Assembly requests are limited to 100 parts; IDs must be unique safe identifiers.
- Placement vectors must contain exactly three finite values and are bounded to +/-100,000 mm.
- Request and response sizes are bounded; each invocation has a timeout.
- Exactly one JSON response line is accepted, with matching protocol and request ID.

The adapter exposes no network endpoint and must not be imported by browser code. Before calling it, the Friday server must perform authentication, authorization, project ownership checks, rate limits, and safe per-job workspace creation.

## Supported single-part primitives
- box: widthMm, depthMm, heightMm.
- cylinder: radiusMm, heightMm.
- plate_with_hole: widthMm, depthMm, heightMm, holeRadiusMm; the through-hole is centered.

## Multi-part assembly request
Use operation validate_assembly or export_assembly_step_ap242. The model contains a parts array. Each part has a unique id, a primitive model, positionMm [x,y,z], and optional rotationDeg [x,y,z]. Rotations are applied about the part origin in X, then Y, then Z order, followed by translation. All coordinates and dimensions use millimetres; rotation values use degrees.

Example:

```json
{
  "protocol": "friday.cad/1",
  "requestId": "press-frame-01",
  "projectId": "press-demo",
  "revision": 1,
  "operation": "validate_assembly",
  "units": "mm",
  "model": {
    "parts": [
      {"id":"base","model":{"shape":"box","widthMm":1000,"depthMm":800,"heightMm":100},"positionMm":[0,0,0]},
      {"id":"left-column","model":{"shape":"box","widthMm":100,"depthMm":100,"heightMm":1600},"positionMm":[0,0,100]},
      {"id":"right-column","model":{"shape":"box","widthMm":100,"depthMm":100,"heightMm":1600},"positionMm":[900,0,100]},
      {"id":"hydraulic-cylinder","model":{"shape":"cylinder","radiusMm":90,"heightMm":500},"positionMm":[500,400,1700]}
    ]
  }
}
```

The native worker creates each B-Rep, applies placement, validates each placed part, and assembles the results into a compound. The response includes each part ID, primitive type, dimensions, placement and individual volume. The summed volume is a simple sum of part volumes; overlapping solids are not subtracted and the result is not a mass or fit calculation.

## Tests
Run with Node.js 20+: `node --test worker-host.test.js`. Tests validate host-side schema/protocol handling with a mocked child process. They do not prove native OCCT compilation, boolean-kernel behavior or STEP output.

## Current limitations
- The worker supports a compound of up to 100 placed primitives, not a feature tree, mating constraints, parametric dependencies, named STEP assembly metadata, PMI or drawing generation.
- Assembly export is a geometric STEP AP242 compound; component naming/assembly semantics need native round-trip verification.
- The C++ worker has not been compiled or run against OCCT on the target Mac.
- STEP AP242 export has not been verified by import/readback.
- The Friday server endpoint, authentication/authorization, per-job workspace creation and cleanup, concurrency limits, and production process isolation remain unimplemented.
- No FEM/CFD, structural safety checks, standards assessment or engineering signoff is provided.
