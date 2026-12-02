## Why

The two live rules texts grew line by line: the machine text carries 18 rule lines and the reader's own text carries 6, and a run reads the same procedure twice - once as a rule sentence and once in the body of the skill that sentence points at. The reader's word of 2026-12-02: «Правила должны стать верхнеуровневым каталогом, который говорит какие навыки читать в каких ситуациях», and at the top level of the machine text only the rules for codemode and the description of `read` are needed, so that a run can open a skill file.

## What Changes

- Both live rules texts stand as catalogues: a line names one situation and the one entry skill that carries it, by the full path of the file a run opens. Procedure detail leaves both texts and stands in the skill bodies named.
- The machine text keeps beside its catalogue the codemode script line and the `read` call shape - the way a run opens a skill file. No other sentence stands at its top level.
- The sentences that leave the rules texts are written into the bodies of the skills that carry their situation: `place-the-instruction`, `appeal-to-the-reader`, `openspec-pipeline`, `long-steps-go-to-the-background`. The reader's remark about the catalogue form joins the placement procedure.
- The reading that names a situation carried twice reads both live rules texts, not only the machine's.
- One stale requirement is retired from the live specs: the rules of a project live in its `AGENTS.md`. The file was removed on the reader's word of 2026-12-02 and no live rule points at it.
- The writing tool's own guidance sentence still sends a rule that binds one repository to that repository's rules file; it moves with the retired requirement.

**No breaking behavior removed**: no tool action, no guard and no skill leaves the machine.

## Capabilities

### New Capabilities

None. Every changed requirement belongs to a capability the project already holds.

### Modified Capabilities

- `agent-instruction-voice` - a new requirement: both live rules texts stand as a catalogue of situations naming the skills that carry them, and the machine text carries no route line beside the codemode script line and the `read` shape. A tool guidance sentence sends a rule to the live rules texts and not to a repository file.
- `session-skill-selection` - a new requirement: the reading that names a situation carried twice reads both live rules texts.
- `agent-tool-review` - one requirement removed: the rules of a project live in its `AGENTS.md` and a run reads them there.

## Impact

- `rules/skill-and-tool-rules.md` and the live `~/.pi/agent/MACHINE_RULES.md`; the live `~/.pi/agent/RULES.md`.
- `skills/place-the-instruction/SKILL.md`, `skills/appeal-to-the-reader/SKILL.md`, `skills/openspec-pipeline/SKILL.md`, `skills/long-steps-go-to-the-background/SKILL.md`, and the installed copies the installer writes.
- `units/workbench/kernel.js`, `units/workbench/standing-prompt.js` and `units/workbench/index.ts` for the route reading and the guidance sentence; `installer.test.mjs` and the guards that hold the old rule lines and the measured bounds.
