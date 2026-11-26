# a-readers-message-becomes-work-or-a-rule

## Why

A message the reader sends while a run is working - a correction, an added demand, a decision - is answered today by doing what it says and nothing more. Nothing records where the instruction went, so the next run redisovers it or breaks it. The standing rules the workbench composes (MACHINE_RULES_BLOCKS in units/workbench/index.ts) and the AGENTS.md files of pibot and pi-workbench hold no rule about it.

Measured 2026-11-26, as a document rather than a test: the reader's message that opened this session's work named four items - the tool catalog, the routing of reader messages, a new project root, and OpenSpec roots inside sub-projects. Before this change was opened, none of the four stood in any spec, change, or rules file of any repository on this machine; the four changes opened on 2026-11-26 (a-run-reaches-a-tool-by-its-own-words, a-readers-message-becomes-work-or-a-rule, an-extension-writes-its-own-openspec-change, pibot-project-holds-every-unit) are the routing being done by hand for the first time.

## What Changes

- The standing rules say: a message the reader sends during work becomes one of three things before the run goes on - a row or a note in an open change, a rule written into an AGENTS.md (the project's own, or the agent home's, created when it holds none), or a new change proposal. The final message of the run names which one it became and where it stands.
- openspec_write gains action rule: the sentence the reader wrote is appended to the rules file the call names, the file is created when the project has none, and a call that repeats a rule the file already carries is refused.
- The AGENTS.md of pibot and of pi-workbench, and the agent-home rules file, carry the routing rule in the same words.
- Tests: the standing-text guard fails when the routing rule is missing from the composed rules; a suite over the pure core covers the rule-write action - the created file, the refused duplicate, the refusal when no file is named.

## Capabilities

### New Capabilities

- reader-instruction-routing: a message the reader sends during work lands in an open change, a rules file, or a new change proposal, and the writing door can put a standing rule into a project that has no rules file yet.

### Modified Capabilities

None. No pi-workbench spec holds a requirement about what a run does with a reader message.

## Impact

- units/workbench/index.ts (MACHINE_RULES_BLOCKS, the actions openspec_write takes) and units/workbench/openspec-core.js (the rule-write shape).
- AGENTS.md in pibot and pi-workbench, and the agent-home rules file those installers write.
- units/workbench/standing-voice.test.mjs and the tests beside the core keep watching the text and the shape.