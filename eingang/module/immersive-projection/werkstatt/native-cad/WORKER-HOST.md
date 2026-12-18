# Native CAD Worker Host Adapter

worker-host.js is a dependency-free Node.js host-side protocol adapter for the first native OCCT JSONL worker (`friday_cad_worker`).

## Security boundary
- The executable path comes only from trusted Friday server configuration and must be absolute.
- Browser requests cannot choose executables, arguments, working directories, environment variables, or file paths.
- Process creation uses spawn with shell disabled and no arguments.
- Requests are allowlisted by protocol version, operation, identifiers, revision, and explicit millimetre units.
- Request and response sizes are bounded; each invocation has a timeout.
- Exactly one JSON response line is accepted, with matching protocol and request ID.
- stderr is capped and used only for diagnostics.

The adapter exposes no network endpoint and must not be imported by browser code. Before calling it, the Friday server must perform authentication, authorization, project ownership checks, rate limits, and safe per-job workspace creation.

## Tests
Run with Node.js 20+: `node --test worker-host.test.js`. Tests use a mocked child process; they validate protocol handling, not OCCT installation or STEP generation.

## Current protocol support
The matching C++ worker currently supports only `validate_shape` and `export_step_ap242` for one bounded parametric box (`shape: box`, `widthMm`, `depthMm`, `heightMm`). It validates the OCCT B-Rep and exports STEP AP242 into its current working directory. The host must create a unique private job directory and set it as `cwd`; never let a browser request choose that path. `build_assembly` and `tessellate_glb` are intentionally not exposed yet.

## Limitation
The native worker source has not yet been compiled or run against OCCT on the target Mac. The Friday server endpoint, authentication/authorization, per-job workspace creation and cleanup, concurrency limits, and production process isolation remain unimplemented. Mocked Node tests do not prove native geometry or STEP export.
