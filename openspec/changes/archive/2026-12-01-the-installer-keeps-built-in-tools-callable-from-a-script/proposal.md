# Proposal: The installer keeps the harness's own tools callable from a script

## Why

Two texts this machine writes do not agree. The rules line the installer writes into `~/.pi/agent/RULES.md` (from `rules/skill-and-tool-rules.md`) promises a run that `read`, `bash`, `edit`, `write` are called from a codemode script; the settings the same installer wrote (`install-settings.mjs:45`) leave those four tools out of the session, and a script of this session answers `tools.read does not exist`. The setting stands as `"defaultTools": ["codemode"]`. pi 1.7.0 resolves a plain name as a replacement of its own default set (`dist/core/settings-manager.js:35` names `read, bash, edit, write` as `DEFAULT_TOOL_NAMES`, `:90-93` applies plain names as that replacement), and a tool of direct exposure is callable from a script only while it is active (`dist/core/agent-session.js:1230-1233`). Row 3.6 of `the-system-prompt-holds-rules-not-tool-or-skill-lists` measured the swing over two scratch agent homes (`tasks.md:22`): with `defaultTools: ["+codemode","+tool_search"]` the greeted session declared 17 of 41 tools and its names carried `read, bash, edit, write`; after the installer rewrote the setting to `["codemode"]` it declared 13 of 42 and carried none.

## What Changes

- `install-settings.mjs` writes and checks `defaultTools` as `["+codemode"]` - a list of additions that puts the script door beside the harness's own default tool set - instead of the plain list `["codemode"]`, which switches that set off.
- The header comment of `install-settings.mjs` (lines 6-9) is rewritten so that "not declared to the model" and "not enabled in the session" are two separate statements, quoting the same `docs/settings.md` lines it already quotes.
- `installer.test.mjs` expects the addition list (its settings case at 239 and its `--check` case at 256-262): a plain name standing in the file is named as wrong, and the install replaces it.
- The rule line the installer writes into the machine's rules text names the work - a file read, a shell step, an edit, a file write, each reached from the script - rather than the four tool names, so the standing text names no tool the session is not shown.
- The comment at `units/workbench/index.ts:1640`, which says this machine stands with `defaultTools: ["+tool_search"]`, is corrected to the setting the installer writes.
- `codemode.mode: "only"` and `codemode.inlineBudget: 0` are not moved, and no tool declaration returns to the model's request: the carrier at `units/workbench/declaration-carrier.js` hides every declared name but `codemode`, and `units/workbench/prompt-is-ours.test.mjs:157` already asserts `read, bash, edit, write` among the hidden ones.

## Capabilities

### New Capabilities

None. The behaviour changed here belongs to `agent-tool-review`, which the section below lists as modified.

### Modified Capabilities

- `agent-tool-review`: the installer's tool-selection setting keeps the tools the harness enables by default enabled and adds only the script door, so a tool the model is not shown stays callable from a script.

## Impact

- `install-settings.mjs` (its `wanted` entry and its header comment) and `installer.test.mjs` (the settings case, the `--check` case).
- `rules/skill-and-tool-rules.md`, and on the next install the one named line of `~/.pi/agent/RULES.md`; nothing else in that file moves.
- `~/.pi/agent/settings.json`: `defaultTools` becomes `["+codemode"]`; `codemode.mode` and `codemode.inlineBudget` stand as they are, and every setting the reader wrote elsewhere stands byte for byte.
- `units/workbench/index.ts:1640` comment only. No tool registration moves, no exposure changes, and no measure is owed by this change.
