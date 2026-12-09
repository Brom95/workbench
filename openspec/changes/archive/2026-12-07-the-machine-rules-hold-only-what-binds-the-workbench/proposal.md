# Proposal

## Why

The live machine rules text has grown to 2760 characters, and its six catalog lines retell what each named skill's body already carries - prose a run reads twice, once in the rules text and once in the skill it opens. The text also carries a line about the bridge ("The bridge speaks English, and the code speaks English") that does not bind the workbench: the workbench has nothing to do with the bridge, and only what binds the workbench's own skills and tools stands in its rules (the reader's word of 2026-12-07: «workbench не имеет никакого отношения к мосту, в машинные правила попадает только то, что имеет отношение непосредственно к workbench»).

## What Changes

- Shorten the six catalog lines of `rules/skill-and-tool-rules.md` to the catalog shape - one situation, the one entry skill by its full path, the act the run owes - dropping the retelling of each skill's body.
- Retire the bridge-English line and the six long catalog lines from the live `~/.pi/agent/MACHINE_RULES.md` by naming them in `rules/retired-rule-lines.md`; the installer retires them by name and appends the six short lines from the list in their place.
- Set `skip_specs: true` in the change's `.openspec.yaml`: no spec-level behavior changes. The installer's ensure / retire / reject-a-route-without-a-path mechanism is unchanged; only the wording of the lines and the placement of the bridge line move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None - the change is a wording and placement refactor inside the mechanism `rules-reach-a-running-session` already holds. The reader's placement principle is carried by the `place-the-instruction` skill, not by a rules-text requirement.

## Impact

- `rules/skill-and-tool-rules.md`: the six catalog lines shortened.
- `rules/retired-rule-lines.md`: seven lines added (the six long catalog lines and the bridge-English line), each with the `> ` prefix the installer reads to retire them.
- `~/.pi/agent/MACHINE_RULES.md`: rewritten by the installer - seven lines retired, six appended; the live text falls from 2760 to about 1200 characters.
- No code, no test, no API change. The `route-lines-name-the-duty` check and the installer's rejection of a route line without a skill path stay satisfied: the short lines keep the full skill path and open with the imperative act.
