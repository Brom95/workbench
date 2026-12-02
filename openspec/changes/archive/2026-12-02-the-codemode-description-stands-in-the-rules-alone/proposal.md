# Proposal

## Why

The standing sentence about calling a tool and about reaching a tool the session was not shown stands in three places at once, and the third is not ours. Measured 2026-12-02 from the request a run of this machine actually sends (the probe `/tmp/prompt-probe2.ts` handed to `pi --print --no-session -e … 'answer with the single word ok'` in `<workspace>/pibot_project`; payload read back from `/tmp/probe-realcwd.json` at 13:40Z and `/tmp/probe-payload3.json` at 13:51Z, one request each):

- the request's system message is 3957 characters and holds only `## Rules`, the marked block of `~/.pi/agent/RULES.md`, the marked block of `~/.pi/agent/MACHINE_RULES.md`, and the line naming the directory the run works in — no preamble, no `<docs>`, no `<skills>`, no `<project_context>`, no `<rules_check>`: the standing composition already holds;
- the same request carries exactly one tool declaration, `codemode`, whose description is 1400 characters of the harness's own text: the call form, the `@options` line, the script globals (`text`, `image`, `console.log`, `store`, `load`, `ALL_TOOLS`, `searchTools`, `describeTool`, `describeNamespace`, `models`) and a `Nested tools:` heading under which no tool stands (`codemode.inlineBudget: 0`). Every tool name the model is handed outside the rules comes from that text, and neither `read` nor `find_tool` is among them;
- the machine rules text (3093 characters, 9 lines) says the same step twice: the script-shape line of 570 characters, naming `read`, `bash`, `edit`, `write`, and the finding-door line of 668 characters, naming `find_tool`, `searchTools`, `describeTool`, `ALL_TOOLS`;
- the run-start `codemode-mode-notice` (1231 characters) repeats the finding-door sentence almost word for word, so a run is greeted with the same route twice.

His words of 2026-12-02: «можно оставить описание codemode, но в нем тогда нужно оставить только read и инструмент поиска инструментов», «Должно быть только одно место, желательно в правилах. Нужно стремиться к тому, чтобы правила были единственным, что формирует системный промпт», «Bash должен возвращать инструмент поиска инструментов, если ничего не нашел», «Инструмент поиска инструментов должен так же возвращать описание инструмента, т.е. мы должны избавиться от describeTool», and his two taps of 14:07Z: «Открывать propose» and «bash уходит из правил».

## What Changes

- **BREAKING** The machine rules text carries **one** line for the step of calling a tool instead of two. It names the script the call is made from, its answer helpers and its bounds line, and names exactly two tools: `read` as the call that reads a file and `find_tool` as the door to a tool the run was not shown. `bash`, `edit`, `write`, `searchTools`, `describeTool` and `ALL_TOOLS` stop standing in the text a run is greeted with.
- **BREAKING** A shell step that came back having found nothing answers with the finding door: the shell's own result carries one line naming `find_tool` and the call a script writes for it, added at the result boundary that already carries the source-search pointer. The shell stays callable; it is the standing text that stops naming it, and the shell's answer is what sends a run back to the finding answer.
- The finding answer carries the description the named tool's own declaration carries, beside its name, its argument names and its declared action words, so no second call is needed to learn what a found tool does. `describeTool` stops standing in the standing text, in the run-start notice and in the finding door's own description (his word of 2026-12-02: «мы должны избавиться от describeTool»).
- The pointer that a shell search already carries names the finding answer when the process reports no ready-made tool for the pattern, instead of pointing at a catalog the session is no longer given (`units/workbench/index.ts:5579`).
- **BREAKING** `install-extension.sh` retires by name the built-in rule lines this checkout no longer names, beside ensuring the line it now names, and says both counts. Today it only adds, so a rewritten built-in line would leave its old copy standing in the live text (measured 2026-12-02 in `install-extension.sh`: `ensure_rule_lines` only appends, and `missing_rule_lines` only counts).
- The run-start `codemode-mode-notice` keeps only the two sentences no rules text can carry: which state of the model-side finding call it measured, and the stop time the machine gives a step that names none. Its mode sentence and its tool-finding paragraph leave.
- The loadout carrier (`prompt_surface`, `units/workbench/declaration-carrier.js`) carries the description of the `codemode` declaration instead of leaving the harness's text standing: what the tool is, the call form, and exactly the two names the standing text names. Measured 2026-12-02T13:51Z (`/tmp/loadout-probe.ts`, payload `/tmp/probe-payload3.json`): a `prepareLoadout` hook returning `descriptions: { codemode: … }` replaces the description the request carries, and the carrier's hook stands after `codemode`'s own in the active order. The comment in `declaration-carrier.js` — the script door is "the one declaration the machine's text cannot replace" — is replaced by that measurement.
- A check ties the tool names the `codemode` description carries to the tool names the standing text names, so the two cannot drift apart. The stale half of the source-search pointer ("the catalog of the mode notice names what this process does carry", `units/workbench/index.ts:5579`) names the finding answer instead, the mode notice carrying no catalog since row 3.1 of `rules-carry-routes-and-machine-rules-stand-alone`.

## Capabilities

### New Capabilities
None. The behaviour stands in the capabilities that already hold the standing text, the tool surface and the shell call.

### Modified Capabilities
- `agent-instruction-voice`: the machine rules text carries one line for the step of calling a tool — the bound script, the named file-reading call and the named finding answer — and no second line about calling or finding; that line may name those two script calls while the standing text names no other tool the session is not shown.
- `tool-surface-discovery`: the standing text names the one-tool finding answer alone, with no catalog, no second finding call and no price, and names no fallback beside it; the `codemode` declaration carries exactly the tools the standing text names.
- `rules-reach-a-running-session`: the installer that writes the built-in rule lines also retires the lines this checkout replaces, naming them and their count.
- `machine-script-execution`: a shell step that ran and answered with nothing and a failed exit answers with the finding answer beside its own output.
- `agent-tool-review`: the pointer beside a shell search names the finding answer when the process reports no tool for the pattern; the finding answer carries the named tool's description, so no run is sent to a second call for it.

## Impact

- `rules/skill-and-tool-rules.md` (one built-in line where two stand), `install-extension.sh` and `installer.test.mjs` (ensure and retire by name, the counts).
- `units/workbench/index.ts` (`modeNoticeText`, `stepBoundSentence`, `sourceSearchPointer`/`pointerTool` and `carryCallAdvice` at the result boundary), `units/workbench/declaration-carrier.js` (the description it carries), `units/workbench/standing-prompt.js` and `units/workbench/kernel.js` (the reading of what the standing text names).
- Tests that quote today's standing text: `prompt-is-ours.test.mjs`, `rules-text-is-bounded.test.mjs`, `one-live-rules-text.test.mjs`, `code-rules-stand-in-one-route.test.mjs`, `mode-notice-catalog.test.mjs`, `codemode-mode-notice.test.mjs`, `tool-surface-budget.test.mjs`, `foreign-tool-rules-offer.test.mjs`, `written-call-boundary.test.mjs`.
- The live texts at the agent home: `~/.pi/agent/MACHINE_RULES.md` loses two lines and gains one.
- Nothing in `pibot`. No harness setting changes: `codemode.inlineBudget` stays 0 and `defaultTools` stays `["+codemode"]`, so `bash`, `edit` and `write` stay callable from a script while their names leave the standing text.