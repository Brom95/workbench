## Why

The analysis of a run was written when the machine had rules text and tools. Since 2026-11-29 it also has
triggers that decide which skill bodies a run is handed, and it can gain a skill the same way it gains a tool.
The analysis as it stands reads the call list and the wall time of a record and offers rules or extensions; it
names neither the trigger states the run was living in nor a skill as something an analysis may propose. The
reader's word of 2026-11-29: the analysis has to be adapted to the new structure - skills, rules, and the
possibility of creating extensions - and the work it points at this time is publishing the extension so that a
different user's rig gets a workbench rather than someone else's rig.

## What Changes

- The shipped analysis skill names what the run was given as part of what is read: which triggers held, which
  bodies were carried into the run, what they cost, and what the offers cost when no run opened them.
- The outcome vocabulary gains two shapes beside rule, changed rule, extension, changed extension, and nothing:
  a skill carried by a named trigger, and an extension prepared so another machine can install it.
- The measure that prices a run's skill offers is named in the skill as the reading that answers those costs, so
  the analysis quotes a reading rather than remembering a number.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `agent-tool-review` - a requirement is added: the analysis reads what the run was given by the trigger
  mechanism, and an outcome may be a skill carried by a trigger or an extension another machine can install.

## Impact

- skills/session-harness-analysis/SKILL.md - what is read, and the shapes an outcome takes.
- measure/skill-offer-and-use.mjs is already the reading that prices offers and carried bodies; no new reading is
  written, and it is what the analysis names when it quotes a cost.
- The analysis run this change carries names its findings; the finding about publishing the extension is opened as
  its own change, not folded into this one.
