# Native CAD Worker Host Adapter

worker-host.js is a dependency-free Node.js host-side protocol adapter for a future native OCCT worker.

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

## Limitation
The current C++ target remains a one-shot smoke test, not a JSONL worker. Do not connect this adapter to that executable. The next native step is a matching C++ JSONL worker with a vetted JSON parser, strict feature allowlists, isolated job workspaces, and OCCT B-Rep/STEP operations.
