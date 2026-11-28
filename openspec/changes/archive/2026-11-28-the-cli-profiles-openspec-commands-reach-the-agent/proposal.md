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


## What the explore re-read at the step that works it (2026-11-28)

- Background task `openspec-verify-surface-measure` ran the checks over this store: `openspec validate --all
  --strict` answered 15 items, 0 failed; `openspec validate --archived` answered 39 archived changes, 0 failed.
- That archived-completion question is already answered here, and by a tool: the stores/changes reading carries the
  line `counts are read from every archived tasks.md: N finished work, M with rows left open, K holding no
  checklist, over T archived changes` (units/workbench/index.ts line 765, read 2026-11-28).
- The archive path the agent uses already validates: the CLI's own help names `--no-validate  Skip validation (not
  recommended, requires confirmation)` on `openspec archive` (read 2026-11-28), so validation is what runs when the
  flag is absent, and the flag is never what the tool builds.
- Continuing a half-worked change is answered by `openspec_work` action=next (its own answer names the next open
  row and its Verify line - measured in this run on the change worked the same day).
- Store registration, re-read 2026-11-28 with `openspec store list --json`: two stores stand, `pi-workbench` and
  `pibot`. The `pi-translator` registration named in the first explore is gone from the registry and
  `<workspace>/pibot_project/pi-translator` does not exist - the reader removed it the same
  day. `openspec store --help` names `unregister <id>` (forget a registration without deleting files) and
  `doctor [id]`, which is what a missing root needs named beside it.
- The expanded profile's value is the CLI's own generated skills. This project keeps no copy of that surface
  (requirements 'The generated skills stay the CLI's own files', 'A retired generated surface is removed entire',
  'The project takes no second copy of the CLI's generated surface'), so the profile stays where it stands and the
  gap is closed in the tools, not by installing the CLI's text.

The explore changed one claim of the first reading: the stale registration is no longer there. What survives is the
behaviour the missing root taught - a store the checkout does not hold has to be named where stores are read.

## What Changes

- The gap between the upstream command surface and this project's tools is written down requirement by requirement:
  which upstream commands our tools already answer (propose, apply, archive, status, validate), which we do not
  (verify a change before archiving, continue a half-worked change, bulk-archive, onboard a new project), and which
  we deliberately keep away from the agent.
- Verify-before-archive, the archived-completion check and resuming a half-worked change are recorded as answered by
  tools this project already has - openspec_read validate, the archived reading of changes, and openspec_work next -
  each named beside the command it stands for. The re-read found no gap to build there.
- A store the checkout no longer holds is named where stores are read, saying what a call naming it cannot answer and
  which command-line verb forgets the registration. Bulk-archive and onboard stay with the command-line program's
  generated surface, which this project does not copy.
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
