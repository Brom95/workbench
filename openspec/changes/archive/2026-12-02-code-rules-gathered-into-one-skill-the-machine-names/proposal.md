# 2026-12-02-code-rules-gathered-into-one-skill-the-machine-names

## Why

The machine rules text carried the rules for writing code as separate lines, and a skill named another skill by a
bare name rather than by the file a run opens. The reader's word of 2026-12-02: the rules related to writing code
are gathered into one rule naming one skill, that skill is described in the machine rules text and may name the
skills under it - among them the OpenSpec entry skill - with their paths stated fully, while what belongs to
codemode and to the `read` call a run makes from a script stays directly in the machine rules text.

## What Changes

- The machine rules text carries one line for code work, pointing at
  `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md`; the codemode script shape, the call form a
  tool is reached with from inside a script, and the doors to a tool the session was not shown stay as their own
  lines in the same text.
- Every line of the machine's own rule list that sends a run to a skill names the full path of that skill's file.
- The new entry skill states the order a run walks before writing, the list of what is never cut for brevity, and
  which skill to open for which situation - naming the OpenSpec entry skill, the long-step skill, the appeal skill,
  the tool-review skill, the analysis skill and the structure-search skill by their paths.
- The standing scan counts a skill a declared package installs as a skill the machine holds, so an entry skill can
  point at it by its full path; a skill no declared package and no skills directory installs stays a defect.

## Impact

- Added: `skills/working-with-code/SKILL.md`
- Modified: `rules/skill-and-tool-rules.md`, `skills/openspec/SKILL.md`,
  `measure/skill-structure-scan.mjs`, the live `~/.pi/agent/MACHINE_RULES.md` and `~/.pi/agent/RULES.md`
- Specs: `agent-instruction-voice`, `rules-reach-a-running-session`, `session-skill-selection`
