## Why

Measured 2026-12-02 in one session record of this machine (`sessions/--<masked-session-dir>--/2026-12-02T19-29-32-494Z_01a2383b-cb4d-7061-9177-280bd87b9fa2.jsonl`): the finding tool this repository registers never ranks the tools the script tool actually carries. `tools.find_tool` answered `agent_files`, `effective_config`, `lsp_navigation` for "read the contents of a file", while the harness's own `searchTools` answers `read` first for the same words; for "list files in a directory" `find_tool` reached no candidate at all and printed the fallback naming `bash`, and `searchTools` reached 8 candidates with no `bash` among them. Inside the script, `tools` and `ALL_TOOLS` carry 38 tools, among them `read`, `write`, `edit`, `bash`; three queries in that run reached 5, 6 and 7 candidates and named none of those four. The cost in that run: two finding calls (14.75 s of model time) and 10 `python` `os.walk` calls where one `ls` answers.

## What Changes

- `find_tool` ranks over the tool set the script tool itself reports (`ALL_TOOLS` / `searchTools`, measured 38 tools), so `read`, `write`, `edit` and `bash` are discoverable through the finding tool the standing rules name.
- The order of the answer states fit for the work asked: the tool whose own declaration answers the asked shape ranks above a general runner, and each of the three shown names carries the declaration line that made it fit. Measured case: `bash` ranks above `python` for a directory listing.
- The answer for work nothing fits keeps its bound of three shown names and adds the candidates its own ranking reached but did not show.
- The vocabulary of this change names these things tools: the finding tool, the script tool, the runner tools. The change directory was renamed from `the-finding-door-ranks-the-tools-the-script-carries` to this name on the reader's word of 2026-12-02, with its `work.json` moved unchanged; the `README.md` note the CLI wrote at `openspec new` still carries the old wording and is rewritten by the first row of this change.
- Nothing is hidden or blocked. `bash` stays callable and stays named - the reader's word of 2026-12-02: using bash is normal and acceptable.
- No rules-text line changes: the ask-first clause and its shell tail stay as they are.

## Capabilities

### New Capabilities

None. The work belongs to `tool-surface-discovery`.

### Modified Capabilities

- `tool-surface-discovery` - the requirement "The finding answer names up to three tools or names bash" ranks over the tools the script tool reports, and the requirement naming what the finding answer leaves out also names the reached-but-unshown candidates when nothing fits. The vocabulary of the requirements this change rewrites names tools, not doors.
- `machine-script-execution` - the requirement "A tool name the process does not report is answered with the finding result" carries the same finding answer, and its answer for a name nothing fits now names the tools it weighed the name against.

## Impact

- `pi-workbench/units/workbench/index.ts` - the finding tool's candidate pool and the order it answers in; `pi-workbench/units/workbench/kernel.js` for the refusal sentences the same tool prints.
- Tests beside it: `pi-workbench/units/workbench/finding-answer-names-one-tool.test.mjs`; the red fixture is quoted from the session record named in the Why, with its queries and its reached counts.
- Upstream read, not edited: pi's own `packages/coding-agent/docs/codemode.md` states that scripts find tools with `searchTools()`, `describeTool()` and `ALL_TOOLS`; `read`, `write`, `edit` and `bash` belong to the harness's script tool, so their declarations are read here and never rewritten.
- Specs: `pi-workbench/openspec/specs/tool-surface-discovery/spec.md`.
