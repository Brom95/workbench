# Design

## 1. The duty is carried by the line's own verb, not by a new sentence about duty

Each line becomes an instruction the run can obey at the moment the situation arrives: "Open the entry skill X at
`<path>` and follow it" / "Read the entry skill X at `<path>` before ...". Rejected: adding a standing sentence at the
top of the machine text saying "open the skills the lines name" - the machine text is a catalogue (the reader's word
of 2026-12-02, held in `agent-instruction-voice`), and a general sentence is paid on every request while the lines stay
descriptive.

## 2. The guard is a check of the list the installer writes from

A test in `units/workbench/` reads `rules/skill-and-tool-rules.md`, takes every line that names a `SKILL.md` path, and
fails naming the lines that state no duty. Rejected: a runtime refusal in `agent_rules` for a rule line without a duty
verb - the wording of a duty is prose the tool cannot judge fairly, it would reach the reader's own text, and the
standing word of this repository is that the machine sets rules rather than restricting tools.

## 3. The old lines are retired by name, not edited in place

The installer matches a rule line byte for byte (`grep -Fxq`, `install-extension.sh:99`), so a reworded line would be
appended while the old one stayed standing - two lines for one situation, which `routeDuplicatesOf` names as a defect.
The six current lines go into `rules/retired-rule-lines.md` with the `> ` prefix and are taken out by
`retire_rule_lines`.

## 4. The skill that places an instruction carries the shape

`skills/place-the-instruction/SKILL.md` is where a run decides how a standing sentence is written, so the duty form is
written there as the shape of a catalogue line and as what a line without it is. Rejected: putting the shape only in
the spec - the spec states what the machine holds, and the skill is what a run reads at the step of writing.

## 5. The situation headings stay

`units/workbench/code-rules-stand-in-one-route.test.mjs:138` reads for the heading "Writing code." in the standing
text, and a heading is the name of the situation the line is for. Headings and the named skills stay; only the
sentence that follows each heading changes.
