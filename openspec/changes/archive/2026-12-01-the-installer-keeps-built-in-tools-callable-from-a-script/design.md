# Design: The installer keeps the harness's own tools callable from a script

## Context

See proposal.md - Why. The constraints this run read, all of them from the running version (pi 1.7.0):

- Active tools are the registered, non-hidden ones, and they are declared to the model (`dist/core/agent-session.js:1236-1250`). A tool is callable from a codemode script when its exposure is `codemode` or `deferred`, or when it is `direct` **and** active (`agent-session.js:1230-1233`). The harness's own file and shell tools are `direct`.
- In `codemode.mode: "only"` the codemode tool's own `prepareLoadout` hook lists every callable tool in its description and returns `hiddenDeclarations` for the callable tools of direct exposure that stand in the declared set (`dist/extensions/codemode/tool.js:245-285`). A hidden declaration leaves the tool active and callable - which is the shape this repository already builds: `units/workbench/declaration-carrier.js` carries that hook and hides every declared name but `codemode`.
- `codemode.inlineBudget: 0` keeps tool declarations out of the codemode description ("lists only namespaces", `docs/settings.md:47`), so an enabled tool costs the request no declaration text.

## Goals / Non-Goals

**Goals:**
- The harness's own file and shell tools are callable from a script of a script-only session.
- The model is still shown exactly one declaration, the script door.
- The installer's setting, its comment, its test and the rules line it writes say the same thing.

**Non-Goals:**
- No new tool, no change to the exposure of a tool this repository registers, no change to `codemode.mode` or `codemode.inlineBudget`.
- No re-measuring of what the run-start catalog costs, and no bringing `tool_search` back.

## Decisions

1. **`["+codemode"]`, a list of additions, not a plain list.** A list made only of additions changes the selection the harness inherits - which with no layer above it is `DEFAULT_TOOL_NAMES`, `read, bash, edit, write` (`settings-manager.js:74-93`) - and states only what this machine adds. Rejected: the plain list `["codemode","read","bash","edit","write"]`, which copies pi's built-in names into this machine's settings, silently drops `powershell, grep, find, ls` (`docs/settings.md:49`) and has to be rewritten whenever pi moves its own defaults. Rejected again: the empty array, already rejected in row 3.5 of `the-system-prompt-holds-rules-not-tool-or-skill-lists` for a different reason - it leaves the session no declared tool at all, the script door gone with the rest.
2. **Mode `only` and the carrier stand as they are.** Enabling the built-ins puts them in the declared set; the carrier's hook takes their declarations out again, so the request gains nothing. Rejected: switching to `codemode.mode: "on"` - that returns every active tool's description to the model, which is exactly what the reader's word of 2026-11-30 ("Вместо объявления должен быть наш текст правил") removed.
3. **The rules line names the work, not the four names.** The standing text SHALL NOT name a tool the session is not shown (`agent-instruction-voice`, "Composed standing text names no tool hidden from the run"), and after this change the four tools are callable and hidden. The names belong where the run-start message lists what a script can call (`agent-tool-review`, "A session is told which tool mode it runs in"), which is composed from the process's own inventory and gains them automatically. Rejected: keeping the four names in the standing rule - a name the session is not shown goes stale the day the mode or the selection moves, and it is paid on every request of every project the extension loads in.
4. **The live setting moves through the installer, not by a hand edit.** `install-settings.mjs --check` already answers which of the three settings stand wrong, and its write leaves foreign keys byte for byte (`installer.test.mjs:235` asserts exactly that). Rejected: editing `~/.pi/agent/settings.json` by hand - the checkout would keep writing the wrong value on the next install.
5. **`tool_search` stays out.** With the additions list it is not enabled, so `withdrawModelSideFindingCall` answers `not-declared` (`units/workbench/index.ts:3993-4007`) - the state `tool-surface-discovery` requires the run-start text to name honestly. Rejected: `["+codemode","+tool_search"]`, the seeding row 3.6 of the earlier change used - it costs 419 characters of declaration (`tasks.md:22`) for a call whose every load is reachable from a script.

## Risks / Trade-offs

- [A run reaches for the shell where a tool of this repository answers the work] -> the reader's own rule keeps tools before the shell, `measure/python-through-shell-count.mjs` and `measure/tool-call-friction.mjs` count shell work and guessed calls over the session records, and his word on when those measures run stands in `measures-of-a-run-wait-for-the-readers-word`.
- [The run-start catalog grows with the harness's own tools listed] -> `inlineBudget: 0` keeps their declarations out of the codemode description; the catalog is composed from what the process reports (`tool-surface-discovery`), and `units/workbench/mode-notice-catalog.test.mjs` holds its shape. The character cost is measured today only over scratch homes (12327 characters of declarations after, `tasks.md:22`).
- [The installer rewrites a setting the reader may have chosen] -> it writes only its three named settings and leaves every other key unchanged, byte for byte; the row's test seeds a foreign key and asserts it survives.

## Migration Plan

1. `node install-settings.mjs --agent-dir ~/.pi/agent --check` names which of the three settings stand wrong today.
2. `install-extension.sh` over the same agent home writes `["+codemode"]`; the check run afterwards answers three already standing.
3. The next greeted session calls `tools.read` and `tools.bash` from its first script, and `agent_files { action: "counts" } ` still answers one declared tool.

Rollback is the setting back to `["codemode"]`: no code has to move, because the carrier hides declarations whether or not the harness's own tools are enabled.

## Open Questions

- What the run-start catalog costs in characters once the harness's own tools are listed in it. This moves no requirement and no file of this change, so the figure waits for the reading `tool-use-and-tool-nonuse-is-read-from-the-records` or for his word to take it.
