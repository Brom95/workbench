# Design

## Decision 1. The runtime is the upstream core vendored and trimmed, on the reader's tap of 2026-12-18

The reader chose "Вэндорить ядро upstream" over a minimal door of the workbench's own and over a companion package.
The source is pi-repl-mode v0.2.0 (FibonaAI/repl-mode, MIT): the files `node-repl.ts`, `node-repl-child.mjs`,
`bridge.ts`, `tools-proxy.mjs`, `config.ts`, `session-state.ts`, `prompt.ts` and `images.ts` travel into
`units/workbench/repl/`, each carrying an attribution header in the manner `discovery.ts` already carries the
pi-codemode derivation (v1.9.0, MIT). Trimmed out, recorded as deviations from upstream: the TUI renderers
(`renderer.ts`), the freeform protocol (`freeform.ts`) and the package-install environment (`envDir`,
`allowPackageInstall`, `$REPL_ENV`) - the workbench installs no packages into the REPL environment, and a session
that wants them stands upstream's own extension. Kept whole: the session-state handoff (compaction and branch
switches), because the workbench's long sessions compact.

## Decision 2. The mode is a value of codemode.mode, not a block of its own

On the reader's word of 2026-12-18 ("возможно в блок codemode в mode добавить repl"), `codemode.mode` accepts
`repl` beside `on` and `only`. Pi resolves any value other than `"only"` to its default (measured:
dist/extensions/codemode/index.js line 14, `mode === "only" ? "only" : SETTINGS_DEFAULTS.codemode.mode`), so the
built-in door cannot stand beside the new one under the tool name `codemode`: while the mode is `repl`,
install-settings.mjs ensures `-builtin:codemode` stands in the agent home's `extensions`, merging into the reader's
own entries rather than replacing them, and removes exactly that entry when the mode leaves `repl`. The workbench's
mode detection, init check and mode notice read the new value; the codemode block's other keys (`inlineBudget`)
stand as they are.

## Decision 3. Guards hold on the file surface; the process surface keeps today's exposure

The child's module hooks answer a cell's import of `fs` or `fs/promises` with a virtual module whose mutation
calls (`writeFile`, `appendFile`, `mkdir`, `mkdtemp`, `rm`, `rmdir`, `unlink`, `rename`, `copyFile`,
`cp`, `truncate`, `chmod`, `chown`, `utimes`) ask the parent before they run: a mutation under a root the
parent guards (`guardedRoots`, carried in the child's environment) rides the same IPC channel as a host call, the
parent's `guard` answers, and a refusal reaches the cell as an error with the file standing as it was. A mutation
outside every guarded root, and every read, runs local as upstream does. The child's own internal filesystem use
keeps the real module: the hooks answer only a cell's import.

Recorded residual risks, measured or reasoned, named here so the door description later states the split honestly:
the synchronous filesystem API (`fs.writeFileSync` and its kin) and `require("fs")` are not intercepted - the
guard covers the async import surface a cell reaches through `import`; `child_process` stays as the bash tool's
exposure today: logged and bounded, not blocked. The door description says what the REPL reaches directly and what
routes through a guarded call, so the split is visible where the run reads it.

## Decision 4. One door name, one description, one record

The REPL answers under the tool name `codemode` with the result shapes the kernel already reads, so the journal
record, the parse-failure advice line and the bound notice keep working without new hooks. The standing text gains
the repl variant of the door description: the call shape, the memory bound and its reset notice, the per-cell
timeout, and the direct-versus-guarded split. A session on `on` or `only` sees the description it sees today.

## Decision 5. The lifecycle and its bounds

The runtime is spawned on the first call of a session and kept between turns. Reset with a notice naming the reason:
the working directory changes, the environment configuration changes, the memory bound is exceeded (default 512 MiB,
upstream's default, settable in the codemode block). One cell is bounded by its own timeout or the settings default
(300 s, upstream's default); the workbench's step bound applies to shell steps made from inside a cell as it applies
today. The child's death between two calls of one turn is answered with the reset notice, as upstream measures it.

## Decision 6. The child is the machine's node, and the live door is measured under a node host

Row 1.1 measured three things that shape the vendored core, recorded here so the trims stay honest. First, bun
answers undefined for node:module registerHooks where node answers function (measured 2026-12-18), and the child
imports registerHooks at its head - so the child can never run as bun, and the vendored runtime spawns the child
as the machine's node: process.execPath when it is node, else `node` from PATH (the workbench's interpreter-finding
manner). Second, the IPC channel between a bun parent and that node child carries nothing - a bun parent's execute
message draws no answer, a node parent's draws the done reply - so the live build test runs under `node --test`
and the bun harness skips it with that reason named. pi itself runs under node (its shebang is #!/usr/bin/env node),
so the production host carries the channel. Third, the vendored files keep upstream's `.ts` import specifiers:
node's native type stripping resolves `.ts` files but maps no `.js` specifier to a `.ts` file, and tsc needs
`allowImportingTsExtensions` for the `.ts` form - a one-line addition to the type-check-only tsconfig. The pi
package types become local stand-ins in `repl-types.ts`, mirroring only the fields the vendored files read.
