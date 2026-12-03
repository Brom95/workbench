# the-route-lines-state-a-duty-to-apply-the-skill

## Why

A catalogue line that only names a path leaves the run free to read the situation as information and go on without
the skill. Measured 2026-12-03 (`bun /dev/shm/pi-drafts/duty-word-survey.mjs`): the list the installer writes from
(`rules/skill-and-tool-rules.md`) and the live text it produced (`~/.pi/agent/MACHINE_RULES.md`) each carry six rule
lines, and three of them state only where the skill stands - "goes through the skill at", "are read from the entry
skill at", "is worked through the skill at" - with nothing saying that the run owes the opening. The reader's word of
2026-12-03 names both halves of the work: the references become rules that oblige applying the skill, and the skill
that places an instruction says the same about every line written after it.

## What Changes

- The six lines in `rules/skill-and-tool-rules.md` are rewritten in the duty form: each names its situation, the one
  entry skill, the full path of its file, and the act the run owes - open it and follow what its body states.
- The six lines as they stand today are added to `rules/retired-rule-lines.md`, so the installer takes the old wording
  out of the live text instead of leaving it standing beside the new one (`install-extension.sh:99` matches a line byte
  for byte, and `retire_rule_lines` at `install-extension.sh:129` is what removes a named line).
- A repository check reads the list the installer writes from and fails naming a line that reaches a `SKILL.md` and
  states no duty; it is written before the rewording and is read failing on the three lines the survey left.
- `skills/place-the-instruction/SKILL.md` states the duty form as the shape a catalogue line takes, so the next rule
  line a run writes is written that way, and names what a line without the duty is.
- The live machine rules text is rewritten by `install-extension.sh` and read back with its six duty lines standing.
- No new mechanism is added, and no tool is restricted: this is the wording of the lines and the skill that states it.

## Capabilities

### New Capabilities

None. The duty a catalogue line states belongs to the capability that already governs the wording of the standing text.

### Modified Capabilities

- `agent-instruction-voice` - the requirement that both live rules texts stand as a catalogue gains the duty each line
  owes, and the check that refuses a line naming a skill file without it.

## Impact

- `rules/skill-and-tool-rules.md` and `rules/retired-rule-lines.md` in this checkout.
- `skills/place-the-instruction/SKILL.md`, which the installer ships to `~/.pi/agent/packages/pi-workbench/skills/`.
- `~/.pi/agent/MACHINE_RULES.md`, rewritten by the installer step; the reader's own `RULES.md` is not opened by it.
- `units/workbench/` - the new check, and the existing route tests that quote the standing wording
  (`code-rules-stand-in-one-route.test.mjs` reads for the situation heading "Writing code.").
- No change to the kernel's readings (`skillRoutesOf`, `routeDuplicatesOf`, `ruleSkillsDanglingOf`): a reworded line is
  still a route line by the shape they read.
