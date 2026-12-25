# Tasks

## 1. Audit brief and command modes

- [x] 1.1 Extend the pure audit planner to carry the ordinary uncovered-only scope or the force all-items scope while preserving item state, coverage, and inventory problems; verify with planner tests for ordinary, force, hidden, disabled, and incomplete inventory.
  Measured: `bun test --timeout 30000 units/workbench/surface-audit.test.mjs` — 10 pass, 0 fail; planner scope and item facts covered.
- [x] 1.2 Extend `/workbench_audit` to accept the literal `force` argument and return the corresponding read-only brief while ordinary invocation remains unchanged; verify command handler tests show no file writes in either mode.
  Measured: `bun test --timeout 30000 units/workbench/surface-audit.test.mjs` — 10 pass, 0 fail; ordinary and force handler modes both preserve the fixture rules file.
- [x] 1.3 Document both invocation forms, the audit brief, and the no-write boundary in `docs/tools.md` and `docs/session.md`; verify the documented commands against the handler tests.
  Measured: `bun test --timeout 30000 units/workbench/surface-audit.test.mjs` — 10 pass, 0 fail; both documented invocation forms and the no-write boundary read back.

## 2. Audit entry skill and proposal contract

- [x] 2.1 Add `skills/audit-surface/SKILL.md` with sequential analysis stages, routes to `place-the-instruction`, `build-the-skill-graph`, and the existing evidence/background/code skills, and no direct write actions; verify skill metadata, body routes, and the no-write check.
  Measured: `bun test --timeout 30000 units/workbench/audit-surface-skill.test.mjs` — 1 pass, 0 fail; metadata, seven ordered stages, required routes and no-write guard read back.
- [x] 2.2 Add proposal and graph-plan rendering and validation for item source, English rule text, default reader home, placement, and graph action; verify tests reject missing source, unresolved paths, and ambiguous homes without writing.
  Measured: `bun test --timeout 30000 units/workbench/surface-audit-proposals.test.mjs` — 5 pass, 0 fail; `bun run typecheck` passed; invalid source, non-English text, unresolved paths and ambiguous homes stayed unwritten.
- [x] 2.3 Register the new skill in package and installer inputs and in the skill call and route tables; verify package contents, installer checks, and entry-skill bound and route tests.
  Measured: `bun test --timeout 30000 units/workbench/entry-skill-body-bound.test.mjs units/workbench/skill-bodies-name-their-calls.test.mjs units/workbench/audit-surface-skill.test.mjs installer.test.mjs` — 23 pass, 0 fail; `bun run typecheck` passed. The manifest and installer carry `skills/`; `skill-call-pairs.js` is shipped and has an empty-call `audit-surface` row; the entry bound includes it. Live machine route remains task 3.3.
- [x] 2.4 Document the skill pipeline and approval handoff in the workbench docs; verify the documentation names `audit-surface`, `place-the-instruction`, and `build-the-skill-graph` without instructing direct writes.
  Measured: `bun test --timeout 30000 units/workbench/audit-surface-docs.test.mjs units/workbench/audit-surface-skill.test.mjs` — 3 pass, 0 fail; `bun run typecheck` passed. `docs/tools.md`, `docs/session.md` and `docs/skills.md` name the sequential read-only pipeline and explicit approval handoff without direct-write calls.

## 3. Audit behavior and approval guards

- [x] 3.1 Add behavior tests proving that ordinary audit does not propose changes to covered items and force audit analyzes covered and uncovered items, including graph move and retire scenarios; verify the focused tests pass.
  Measured: `bun test --timeout 30000 units/workbench/surface-audit-review.test.mjs units/workbench/surface-audit.test.mjs units/workbench/surface-audit-proposals.test.mjs` — 18 pass, 0 fail; `bun run typecheck` passed. Ordinary covered rows have no analysis or replacement proposal; force carries move, retire, add and stand reviews without mutating the input.
- [x] 3.2 Add behavior tests proving that proposals default to reader `RULES.md`, machine rules carry only minimal routes, and agent and reader variants require explicit selection; verify the no-write assertions pass.
  Measured: `bun test --timeout 30000 units/workbench/surface-audit-variants.test.mjs units/workbench/surface-audit-proposals.test.mjs units/workbench/surface-audit-review.test.mjs` — 11 pass, 0 fail; `bun run typecheck` passed. Reader home is the default; machine-rule bodies are rejected unless a minimal route or explicit home approval is present; differing variants require approved selection; all results have `wrote: false`.
- [x] 3.3 After implementation approval, add the minimal `audit-surface` route to `rules/skill-and-tool-rules.md` and any required retired-line entry; verify installer route validation and rules-source tests pass.
  Measured: `bun test --timeout 30000 installer.test.mjs units/workbench/code-rules-stand-in-one-route.test.mjs units/workbench/rules-have-one-source.test.mjs units/workbench/rules-from-its-own-home.test.mjs units/workbench/init-checks-the-skills-the-rules-name.test.mjs units/workbench/finding-answer-names-a-skill.test.mjs` — 37 pass, 0 fail. The catalogue has six full-path routes; no retired-line entry was required because no previous audit route existed.

- [x] 3.4 Keep hidden or disabled audit state evidence-only: ordinary mode must not invent a route proposal, and force mode must keep the analysis consistent.
  Measured 2026-12-24: Review found ordinary disabled-skill proposal violated the state-evidence boundary. Red-first surface-audit.test.mjs failed at disabled.proposal=null with the re-enable/add-route object; after the minimal planner fix the test is green, and the six focused audit files pass 24/24 with 0 fail. Disabled skills remain visible, ordinary proposal/analysis are null, and force analysis stands without a legacy proposal.

- [x] 3.5 Make audit variant comparison and rendering explicit: differing sources require approval, while one or identical variants must not demand a selection.
  Measured 2026-12-24: Red-first surface-audit-variants.test.mjs failed two new assertions (single.differs and source-only differs were undefined). After adding explicit differs comparison and no-difference rendering, the focused file passes 5/5 with 0 fail; single and identical variants no longer request selection, while a valid source-only difference requires approval.

- [x] 3.6 Name the shell search that workbench_audit replaces in its command description so the agent can choose the workflow tool without a wasted search.
  Measured 2026-12-24: Red-first surface-audit.test.mjs failed because the registered workbench_audit description did not name grep. After the description names grep and find as the replaced shell search, the focused file passes 10/10 with 0 fail; the force argument and read-only behavior remain covered.

## 4. Integration verification

- [x] 4.1 Run the full workbench test suite, typecheck, and strict OpenSpec validation; verify zero failures and no validation issues.
  Measured 2026-12-24: Full workbench suite: 689 pass, 0 fail (110 files, 20.80s); bun run typecheck passed; openspec validate workbench-audit-pipeline --strict --json returned valid=true and issues=[]. Final run followed the standard skill-heading boundary fix.
- [x] 4.2 Run the installer `--check` and smoke-test ordinary and force audit against a fixture; verify read-only results and no unexpected repository diffs.
  Measured 2026-12-24: Isolated install/check: INSTALL_EXIT=0 and CHECK_EXIT=0. Temporary handler fixture: AUDIT_SMOKE_EXIT=0; ordinary scope=uncovered, force scope=all; covered row has no ordinary proposal, force has covered analysis; reader and machine rules stayed byte-identical. No smoke files remain in the repository. git diff --check is clean excluding the pre-existing blank-line-at-EOF warning in openspec/specs/reader-instruction-routing/spec.md from earlier correct-openspec-boundary work; that file was left untouched.

## Workflow follow-up

- Archive the change only after review and all tracked rows are closed.
- Keep OpenSpec extraction as a separate change; do not include it in this change.
- Reader-owned `RULES.md` edits remain outside this change until the reader explicitly approves a proposal.
