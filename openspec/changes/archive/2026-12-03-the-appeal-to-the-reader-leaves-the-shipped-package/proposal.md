# The appeal to the reader leaves the shipped package

## Why

How the machine speaks to the reader is his own rule, and it is currently shipped as machine procedure. `skills/appeal-to-the-reader/SKILL.md` ships in the package (the installed copy at `~/.pi/agent/packages/pi-workbench/skills/appeal-to-the-reader/SKILL.md` is byte-identical to the checkout, 4851 bytes each, read 2026-12-03T03:52Z), and `rules/skill-and-tool-rules.md:36` writes the catalogue line for it into `~/.pi/agent/MACHINE_RULES.md:2`. The reader's word of 2026-12-03, after a run of his own sent him a report that read as a word-for-word copy of English sentences and carried a ledger of figures he never asked for: «Общение с пользователем это вообще пользовательское правило, которое не должно быть ни в инсталлере, ни в машинных», and through the question dialog the same day he chose «Убрать весь навык». The rule now stands in his own text `~/.pi/agent/RULES.md`, which is a home the machine's installer does not write and its rules text does not carry.

## What Changes

- The skill `skills/appeal-to-the-reader/` is removed from the package: the installer ships no skill of addressing the reader, and the installed copy that stands at `~/.pi/agent/packages/pi-workbench/skills/appeal-to-the-reader/SKILL.md` is taken away with it.
- `rules/skill-and-tool-rules.md` loses the line that routes "an appeal to the reader" to that skill, and the live `~/.pi/agent/MACHINE_RULES.md` loses the line the installer wrote from it. No machine rule of this kind is left standing in either text.
- What the skill taught moves into the reader's own rules text, by his hand and not through this change: the draft and the act that reads it back and rewrites it, drafts kept out of the project's files, the question put through the door with the bound that step names for itself, and what may reach a run unasked.
- The skills that point at the removed one lose the pointer: `skills/working-with-code/SKILL.md` (its step 9 and the row of its situation table) and `skills/openspec-work-record/SKILL.md`.
- The four test files that name the removed skill as their example are re-aimed at a shipped skill that stays, so the guards over the rules catalogue and the route lines keep their teeth. No test of a skill's wording is written and none is measured.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reader-appeal-procedure` — three requirements leave the machine's spec: "An appeal to the reader is drafted in two acts by two hands", "The drafts of an appeal stand outside the project's files", and "One skill carries the procedure of addressing the reader". They become the reader's rules, not the machine's. The fourth requirement, "Nothing reaches a run on its own initiative except a question", is about what the kernel leaves in a run's context and stays.

## Impact

- `skills/appeal-to-the-reader/SKILL.md` (deleted) and the installed copy at `~/.pi/agent/packages/pi-workbench/skills/appeal-to-the-reader/SKILL.md`; `install-extension.sh --check` must answer no stale copy for a skill the checkout no longer ships.
- `rules/skill-and-tool-rules.md` and the live `~/.pi/agent/MACHINE_RULES.md`.
- `skills/working-with-code/SKILL.md`, `skills/openspec-work-record/SKILL.md`.
- `units/workbench/code-rules-stand-in-one-route.test.mjs`, `units/workbench/skill-rules-not-triggers.test.mjs`, `units/workbench/rules-tool-names-the-home.test.mjs`, `units/workbench/place-names-a-foreign-home.test.mjs`.
- `openspec/specs/reader-appeal-procedure/spec.md` keeps one requirement; its Purpose line is retyped to what is left.
- `~/.pi/agent/RULES.md` grows by his own hand; this change writes nothing there.
