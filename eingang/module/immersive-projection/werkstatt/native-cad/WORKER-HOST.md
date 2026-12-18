# Native CAD Worker Host Adapter

worker-host.js is a dependency-free Node.js host-side protocol adapter for the native OCCT JSONL worker (friday_cad_worker).

## Security boundary
- The executable path comes only from trusted Friday server configuration and must be absolute.
- Browser requests cannot choose executables, arguments, working directories, environment variables, or file paths.
- Process creation uses spawn with shell disabled and no arguments.
- Requests are allowlisted by protocol version, operation, identifiers, revision, explicit millimetre units, primitive type and primitive fields.
- Request and response sizes are bounded; each invocation has a timeout.
- Exactly one JSON response line is accepted, with matching protocol and request ID.

The adapter exposes no network endpoint and must not be imported by browser code. Before calling it, the Friday server must perform authentication, authorization, project ownership checks, rate limits, and safe per-job workspace creation.

## Supported primitives
- box: widthMm, depthMm, heightMm.
- cylinder: radiusMm, heightMm.
- plate_with_hole: widthMm, depthMm, heightMm, holeRadiusMm; the through-hole is centered.

All dimensions are finite, positive millimetre values capped at 100,000 mm. The hole radius must be smaller than half the smaller plate side. Unknown fields and primitives are rejected. The OCCT worker creates and validates a B-Rep; export_step_ap242 writes one STEP AP242 artifact into the private process working directory.

## Tests
Run with Node.js 20+: node --test worker-host.test.js. Tests validate host-side schema/protocol handling with a mocked child process. They do not prove native OCCT compilation, boolean-kernel behavior or STEP output.

## Current limitations
- The worker handles one primitive per request; no feature tree, multi-part assembly, constraints, materials, PMI or drawing generation yet.
- The C++ worker has not been compiled or run against OCCT on the target Mac.
- STEP AP242 export has not been verified by import/readback.
- The Friday server endpoint, authentication/authorization, per-job workspace creation and cleanup, concurrency limits, and production process isolation remain unimplemented.
- No FEM/CFD, structural safety checks, standards assessment or engineering signoff is provided.
