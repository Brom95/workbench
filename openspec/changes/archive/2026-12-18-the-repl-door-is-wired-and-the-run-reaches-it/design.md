# Design

The vendored core, the guards' mechanism, the mode in settings and the readings are settled by the archived change
2026-12-18-a-repl-door-the-codemode-block-names. What stands unwired is the door: no tool named codemode is registered,
so a repl session is handed no script door. This change wires it and gives it the minimal instruction set.

## Decisions

### 1. The door is one tool the workbench registers, keyed on the mode

Under mode repl the workbench registers one tool named codemode - the door - whose execute runs the vendored
NodeReplRuntime (units/workbench/repl/node-repl.ts). The registration rides the extension's load path where the other
workbench tools are registered (index.ts, the buildTools loop), keyed on the mode read from the session's settings:
repl registers the door, on and only leave pi's built-in standing. The door answers under the tool name codemode, so the
declaration carrier, the event hooks and the readings the archived change wired keep working against it.

### 2. The bridge runs nested calls through the agent's tool pipeline

The cell's tools.* calls reach the host through a ReplToolBridge the workbench owns (units/workbench/repl/repl-types.ts).
Its getToolCaller(name) returns a function that runs the nested call through pi's ctx.executeTool - the same mechanism
pi's built-in codemode uses (dist/core/nested-tool-calls.d.ts: "tool calls that a tool makes while it runs
(ctx.executeTool()), for example from codemode scripts"), so the call runs through the agent's tool pipeline with its
hooks, emits tool_execution_* events with a parentToolCallId, and is recorded on the result. The discovery calls
(searchTools / api / describeTool / describeNamespace) read the session's tool inventory the way the declaration carrier
reads it. catalogId, getCalls and cancelPending follow the runtime's contract.

### 3. The guard routes mutations under the guarded roots through the guarded write door

The runtime is given guardedRoots and a guard callback (the mechanism the archived change's row 1.2 stands and tests: a
mutation under a guarded root asks the parent before it runs, a refusal leaves the file byte-identical). The production
guard routes those mutations through the workbench's guarded write door - the validation the workbench's own write path
answers - so a write the workbench would refuse is refused under the REPL too. The exact roots and paths the guard watches
are settled against the workbench's existing write guards during the work, with the evidence measured.

### 4. The lifecycle is wired to the session

The runtime is one instance per session: spawned on the session's first call, its state kept across turns. It is reset
when the working directory changes (the door reads the call's cwd and resets when it differs from the running REPL's),
when the environment configuration changes, and when the memory bound is exceeded (the runtime's watch, which answers a
reset reason); each reset is answered with a notice naming the reason. Each call is bounded by a timeout the call or the
settings name, defaulting to the runtime's per-cell bound.

### 5. The minimal instruction set is the door's description, composed from the standing text

The instruction set a run needs to operate the door is the description composed from the standing text's repl variant
(standing-prompt.js, standingCallShapeTextOf - the variant the archived change's row 3.1 stands), carried by the
declaration carrier the way the codemode door's description is carried: the call shape, the memory bound, the timeout and
the split between the direct surface and the guarded doors. The wiring registers the door so this description has the
declaration it stands in; no second script surface is declared.

### 6. Under repl the model is shown the door alone

On the reader's word of 2026-12-18 - "repl как codemode only", and his tap «Да, спрятать всё» - under mode repl the
session's model is shown the codemode door as its only tool declaration: the declarations of the direct surface leave
the request, and the tools stay reachable through the door's nested calls. The mechanism stands in the declaration
carrier (declaration-carrier.js, the tool prompt_surface): its prepareLoadout hides every declaration but codemode's
- the hook pi fills _hiddenDeclarations from (dist/core/agent-session.js:1273-1290) - and a hook that hides a
declaration leaves the tool active and callable through the script door. Under repl codemode is the REPL door, so the
carrier leaves the model with the door alone. The row measures this under a repl session and closes any declaration
that escapes the hiding there.

## Residual risks

- The production guard's routing (decision 3) is the one decision not yet measured against the workbench's write guards;
  it is settled during the work with evidence, and a gap there would let a write through that the guarded doors would
  refuse.
- ctx.executeTool threading (signal, onUpdate) under a long-running REPL cell is measured against pi's nested-call
  pipeline during the work; a mismatch would surface as a nested call that never settles.