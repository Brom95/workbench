# The OpenSpec command surface the CLI profiles name reaches the agent

> Queued 2026-11-28 on the reader's list of standing ideas ("read the OpenSpec documentation and integrate it as
> fully as possible"). Explored the same day; no row is written yet.

## Why

This project drives OpenSpec through its own tools and skills, which cover reading, closing rows, opening and
archiving changes. The upstream CLI ships a wider command surface - explore, continue, verify, bulk-archive, onboard
- and a profile mechanism to select it. Some of that surface duplicates what our tools already do better for this
machine; some of it is genuinely missing. The proposal names the gap after reading the upstream documentation rather
than guessing it.

## What the explore read

- Installed CLI, measured 2026-11-28: `openspec --version` prints 2.2.0.
- Upstream README (fetched 2026-11-28 from github.com/Fission-AI/OpenSpec): the default profile carries
  `/openspec-explore`, `/openspec-propose`, `/openspec-apply-change`, `/openspec-archive-change`; the expanded
  profile adds `openspec-new-change`, `openspec-continue-change`, `openspec-ff-change`,
  `openspec-verify-change`, `openspec-bulk-archive-change`, `openspec-onboard`, selected with
  `openspec config profile` and applied with `openspec update`.
- `docs/quickstart` (fetched 2026-11-28): the five-step loop - explore, propose, review, apply, archive - with the
  review step belonging to the human, apply resuming "at the first unchecked task", and archive pruning offered as an
  option: `openspec/changes/archive/<change>/specs/` may be deleted when git is the spec history, and
  `openspec validate --archived` still works because it checks task completion.
- `docs/stores` (fetched 2026-11-28, marked beta upstream): `openspec store setup`, `openspec store register`,
  `--store <id>` on ordinary commands, the store name committed in `.openspec-store/store.yaml`. This project already
  runs on that mechanism: `openspec_project` action=stores measured 2026-11-28 registers `pibot`, `pi-workbench` and
  `pi-translator` - the last pointing at `<workspace>/pibot_project/pi-translator`, a root
  the checkout no longer holds since the translator left the project on 2026-11-28.
- Local skill inventory, measured 2026-11-28 (`~/.pi/agent/skills`): `openspec-artifact-writing`,
  `openspec-pipeline`, `review-agent-tools`. The CLI's own skills are not installed here - deliberate, and this
  change does not undo it.

## What Changes

- The gap between the upstream command surface and this project's tools is written down requirement by requirement:
  which upstream commands our tools already answer (propose, apply, archive, status, validate), which we do not
  (verify a change before archiving, continue a half-worked change, bulk-archive, onboard a new project), and which
  we deliberately keep away from the agent.
- Verify-before-archive becomes reachable: the CLI's own check that a change's artifacts, tasks and delta agree
  before it is archived, wrapped in the tool that already opens and archives changes.
- The stale store registration is brought under a rule: a registered store whose root the checkout no longer holds is
  named where stores are listed, and the reading says what it costs.
- The pipeline text names the review step as the reader's own, so the shape the quickstart draws is not silently
  merged into the agent's steps.

## Capabilities

- **Modified Capabilities**: `openspec-workflow-access` - the requirements naming what the agent may ask of OpenSpec
  and through which tool. Existing requirements that change are copied whole into the delta at propose time.
- **New Capabilities**: none proposed yet. If store hygiene turns out to be its own behaviour it becomes
  `openspec-store-registry`; decide at propose, not here.

## Impact

- The workbench planning tools and their tests in `pi-workbench/units/workbench/`.
- The pipeline skill text, and possibly the installed OpenSpec configuration (profile selection) - a change to what
  the running session loaded, so the run that lands it commits its work, writes its record and ends its own process.
