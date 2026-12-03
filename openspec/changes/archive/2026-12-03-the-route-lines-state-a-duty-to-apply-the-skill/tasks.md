# Tasks

## 1. The machine's own list says what the run owes

- [x] 1.1 Write the check that reads the installer's list for a line reaching a `SKILL.md` with no act stated, run it, and read it failing on the lines the 2026-12-03 survey left without a duty.
  Verify: bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs is written before any line of the list is rewritten, and is read failing on the route lines that name a skill file and state no act.
  Measured 2026-12-03: red: bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs - 1 pass, 1 fail; the failing test listed the route lines of rules/skill-and-tool-rules.md that name a SKILL.md and state no act: the line for writing code, the line for a step that needs more time, the line for the order of an OpenSpec change, the line for a review of a tool, the line for a finished run of this machine, the line for an instruction that has to be placed - six lines named by the failure, five printed by the tail of the run
- [x] 1.2 Rewrite the six lines of `rules/skill-and-tool-rules.md` in the duty form and carry the six lines as they stand today into `rules/retired-rule-lines.md`.
  Verify: bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs answers 2 pass, 0 fail, and the six lines as they stood stand in rules/retired-rule-lines.md with the `> ` prefix, so the installer takes them out of the live text; the count sentence at the head of that file names eleven lines.
  Measured 2026-12-03: bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs - 2 pass, 0 fail; rules/retired-rule-lines.md holds the six lines as they stood, each with the > prefix, and its count sentence names eleven lines; the six lines as they were no longer stand in rules/skill-and-tool-rules.md
- [x] 1.3 Run `install-extension.sh`, read the live machine rules text, and confirm six duty lines stand with none of the retired wording left beside them.
  Verify: the install prints the rules it added and retired, and `grep -Fx` of each retired line against ~/.pi/agent/MACHINE_RULES.md answers nothing while each new line answers once; the reading of the live text names six rule lines, each opening with an imperative.
  Measured 2026-12-03: install-extension.sh ran and printed the rules it added and retired; the first run retired five of the six retired lines and left one standing, the second retired the one left standing; ~/.pi/agent/MACHINE_RULES.md now holds six rule lines, each opening with an imperative (Open, Open, Read, Work, Run, Weigh), and a grep for the old wording - 'goes through the skill at', 'is read from the entry skill at', 'is worked through the skill at', 'is weighed through the skill at', 'is analysed through the skill at' - answers nothing

## 2. The skill that places an instruction carries the shape

- [x] 2.1 Write the duty form into `skills/place-the-instruction/SKILL.md`: the shape a catalogue line takes and what a line naming a path without the act is.
  Verify: bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs and the whole suite still pass, and the body states the duty form beside 'The two texts stand as catalogues' and 'The writing', inside the bound the entry-skill body check guards.
  Measured 2026-12-03: bun test --timeout 30000 over the repository: 653 pass, 0 fail across 97 files; skills/place-the-instruction/SKILL.md carries 'The shape a rule line takes' between 'The two texts stand as catalogues' and 'The homes an instruction can live in' and now holds 6146 characters, inside the 8000 the entry-skill body bound guards; units/workbench/route-lines-name-the-duty.test.mjs answers 2 pass, 0 fail; openspec validate --type change --strict answers passed 1, failed 0
