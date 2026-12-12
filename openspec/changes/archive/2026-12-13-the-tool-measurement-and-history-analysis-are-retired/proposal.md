# Proposal

## Why

The review machinery around this repository's own tools grew heavier than what it pays: the review is split across three skills, its measurement branch reads the machine's records and ends in a host restart, and two hand-run measurement harnesses - the A/B arms over rule texts and the mutation measurement - spend runs on checks nothing shipped depends on. The reader's word of 2026-12-12: adding skills and working with rules stay, while tool measurement and history analysis step back.

## What Changes

- Remove the skills `review-agent-tool-description` and `review-agent-tool-measurement`. **BREAKING** for any session routing to them - no rule line and no standing text points to them; `review-agent-tools` stays as the one tool-review skill.
- Trim `review-agent-tools`: item 11 carries the four parts of a description in-body, the routing table to the removed branches is removed, and the end clause drops its measurement wording.
- Remove `units/gates/` (the arms A/B harness with its fixtures and tasks) and `units/workbench/mutate.mjs` with `mutate.test.mjs`. Both are development-only and named in no package manifest.
- Update `skill-call-pairs.js` (two rows), the tests naming a removed skill (`entry-skill-body-bound.test.mjs`, `claim-names-what-reruns-it.test.mjs`), `README.md` and `CHANGELOG.md`.
- Stay untouched: `build-the-skill-graph`, the rules lifecycle (`place-the-instruction`, `agent_rules`), the `agent_files` and `restart_host` tools, and the machine rule line "A review of a tool this repository adds" - the review remains, lighter.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The checklist the `agent-tool-review` spec requires stands as written - carried by the one review skill that stays - and its scenario "The apparatus that used to route the agent is gone" already governs this withdrawal: what the removed apparatus knew moves into the descriptions of the tools it steered. No requirement changes, so the change declares `skip_specs`.

## Impact

- `skills/review-agent-tools/SKILL.md` (body trimmed; routing table removed; item 11 carries the four parts)
- `skills/review-agent-tool-description/`, `skills/review-agent-tool-measurement/` removed
- `units/gates/`, `units/workbench/mutate.mjs`, `units/workbench/mutate.test.mjs` removed
- `units/workbench/skill-call-pairs.js`, `units/workbench/entry-skill-body-bound.test.mjs`, `units/workbench/claim-names-what-reruns-it.test.mjs`
- `README.md`, `CHANGELOG.md`
- The suite must answer 0 fail; the package manifest names none of the removed paths, so nothing published changes shape.