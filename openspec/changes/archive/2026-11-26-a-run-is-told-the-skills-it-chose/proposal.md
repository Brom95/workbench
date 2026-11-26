# Proposal

## Why

The four skills of this machine are installed machine-wide (tools/agent-skills/install.sh into
~/.pi/agent/skills, measured: four skill directories stand there today) and every session's prompt lists all
of them whatever that session is about. The cost is paid by every run, the benefit by the few that plan work.
The reader's item Q3 of 2026-11-23 asks which skills a run is told about, chosen from what the run is doing, and
whether the exploration a change's first rows need is carried by a skill of its own.
The harness already carries the doors for this: per-run loading with --skill and --no-skills, and per-package
resource filters in the settings; the workbench already rewrites what a session is told about its surface at run start.

## What Changes

- A rule, written where a run reads it, for what makes a change need exploration: a capability the specs do not hold,
  a file the session has not read, a fact no local file carries.
- The skills a session is told about are chosen from what that session is working on, and the choice is stated in the
  session rather than left to discovery.
- The exploration a change's first rows need has a home, and what it owes the change is written into the row notes
  rather than remembered.

## Capabilities

### New Capabilities

- `session-skill-selection`: which skills a run is told about, chosen from the work the run is doing.

### Modified Capabilities

- None. The selection was meant to extend the machine-skill requirements of the tool-review spec; those
  requirements are damaged in the current spec - one requirement text stops mid-sentence and one carries scenario
  headings cut out of a single sentence - and copying that whole into a delta would launder the damage into a new
  requirement. The damage is opened as its own queued change, and the selection lives in the new capability alone.

## Impact

- `measure/skill-offer-and-use.mjs` with its test - the measure of what a session is handed and what it opens,
  re-runnable with `bun run measure/skill-offer-and-use.mjs --since 2026-11-18`.
- `units/workbench/index.ts` - `skillSelectionOf` and `skillSelectionSection`, subscribed at `before_agent_start`
  beside the standing-rules handler, restating the skills section in place.
- `skills/openspec-pipeline/SKILL.md` - the rule for when a change needs exploration and what the exploration owes
  the row that did it.
- No skills installer: the machine-wide skills installer was retired in pibot (commit b089b8e) and each package now
  carries its own skills - which is why the choice had to be stated per session rather than installed per project.