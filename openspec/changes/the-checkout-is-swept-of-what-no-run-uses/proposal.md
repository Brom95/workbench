# the-checkout-is-swept-of-what-no-run-uses

## Why

Three measurements were taken before anything was claimed.

The checkout of pi-workbench tracks 153 files. A scan that asks, for every tracked file, whether any other tracked file names it, left 20 files nothing names: one-off probes and measures whose change is long archived - `measure/rules-mid-run-probe.mjs`, `measure/sendback-probe.mjs`, `measure/steer-boundary-wait.py`, `measure/surface-map-live.mjs`, `units/workbench/probe-background-runners.mjs`, `units/workbench/probe-background-call-survival.mjs`, `units/workbench/pi-jiti.mjs`, `units/workbench/rules-cost-measured.mjs` - plus two skill side files (`skills/openspec-artifact-writing/examples.md`, `skills/openspec-artifact-writing/glossary.md`) that its own SKILL.md never mentions and three gate fixtures under `units/gates/tasks/` and `units/gates/candidate-rules.md`. Nothing in the repository says whether a file like these is kept on purpose.

The standing measurement of skill offer and use (`measure/skill-offer-and-use.mjs`, window since 2026-11-18, 53 sessions) reads: 8.58 skills named to every session, 4775 characters of prompt per run, 83 skill files opened in total, and four skills named to all 53 sessions and opened in none of them - all four are the code-navigation skills of the pi-lens package. The prompt cost of an offer that is never taken is paid by every request of every run.

At the project root, above both stores, a file named `[object Object]` stands since 2026-11-28 holding the nine bytes `undefined`. No tool of either store names it.

The bridge root holds 633 tracked files, 543 of them Go, and the same name scan finds 549 Go functions with no call or mention in the tracked tree - test functions and the pi client's RPC surface among them. That sweep is the bridge's own and is written up in its store, not here: this change is the workbench's files, the shared project root, and the offer of skills.

## What Changes

- A sweep measure of this checkout answers, per tracked file, whether anything in the repository names it, and says for each candidate what kind of file it is and what would have named it. It is a measurement, not a lint: it prints candidates for a human and a run to judge, and it never deletes.
- The one-off probes and measures named above are removed, and their removal is measured: the test suite and the work check stand green before and after, and the sweep prints a shorter candidate list after than before.
- The skill offer is read with its cost: per skill, how many sessions it was named to, how many times its file was opened, and what its description costs in the prompt of every request. The answer names the skills offered to every session and opened by none.
- The sweep covers the project root as well as the unit, so a file that belongs to no tool of either store is named where it stands.
- The rules file of this repository states where a probe or a one-off measure lives and when it dies with the change it measured.

No behaviour of the agent changes: nothing the reader can feel in a run changes except one fewer prompt cost per run, and that is reported as a number in the row that measures it.

## Capabilities

### New Capabilities

None. The work belongs to capabilities the repository already has.

### Modified Capabilities

- `run-behaviour-measure` - the measure surface answers which tracked files nothing in the repository names, for the checkout and for the project root above the stores.
- `session-skill-selection` - the skill offer is measured with its prompt cost and with the sessions that opened it, and a skill named to every session and opened by none is named in the answer.

## Impact

- `measure/`: one new measure with its test; several one-off probes and measures removed.
- `units/workbench/`: four probe and helper files removed.
- `skills/openspec-artifact-writing/`: two side files judged - kept with their SKILL.md naming them, or removed.
- `AGENTS.md` of pi-workbench: the rule about the life of a probe.
- The project root: one stray file removed.
- The bridge root (`pibot/`) is untouched by this change; its dead Go code is a change of its own store.
