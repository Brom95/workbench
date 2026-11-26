# standing-rules-in-plain-english

## Why

Every run on this machine is handed the same instruction text: the standing machine rules the workbench composes,
the repository `AGENTS.md` files, and the skills that teach the workflow. That text states ordinary requirements in
invented words - a tool is a "door", an action is "the act", a decision is "the reader's word", evidence starts
with "Measured 2026-11-16:" - and it retells long incident stories inside the rules themselves. A session copies
the voice of the text it is given, so the reader is answered about doors and acts instead of tools and results.

## What Changes

- The standing machine rules are rewritten in plain English: the same rules, stated directly, with no invented
  nouns and no incident story inside a rule. The measurements a rule rests on keep their place in the evidence
  under the closed change and in the session analyses; a rule that needs one names the date and the change
  instead of retelling the incident.
- A test in the workbench fails when the invented vocabulary returns to the standing text.
- The repository instruction files - `pibot/AGENTS.md`, `pi-workbench/AGENTS.md`, and the agent-home
  `~/.pi/agent/AGENTS.md` - restate the same rules in the same plain words.
- No guidance about how to write prose is added. The existing guard that forbids speech guidance stays, and the
  rule about documentation and code keeps its wording.

## Capabilities

### New Capabilities

- `agent-instruction-voice`: the instruction text a run is handed is written in plain English, and the code that
  composes it carries a test that fails when figurative vocabulary returns.

### Modified Capabilities

None. No existing pi-workbench spec holds a requirement about the wording of the standing rules.

## Impact

- `units/workbench/index.ts` (the `MACHINE_RULES_BLOCKS` composition) and a new test beside it.
- `AGENTS.md` in pibot and in pi-workbench, and `~/.pi/agent/AGENTS.md`.
- The tone of every session's answers changes. No tool and no spec-level behaviour changes.
- Tests that read the standing text keep passing: the duplicate check reads the sentence "Documentation and code
  are written in English", the speech guard reads a block opening with "2. **", and the language-rule test
  forbids draft-work words in the standing text.
