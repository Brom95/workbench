# Proposal

## Why

The 2026-12-19 split moved the REPL door, declaration carrier and script-call advices to pi-stategate, but pi-workbench still composes the generic call-shape for the built-in `only` mode, and stategate does nothing under `on`/`only`. The reader requires all codemode/repl work to live in pi-stategate, while pi-workbench keeps rules, skills and workflow.

## What Changes

- **BREAKING** Move the built-in `only` call-shape text from `pi-workbench/standing-prompt.js` to `pi-stategate/teaching.js` and land it through stategate's `before_provider_request` teaching block.
- **BREAKING** Extend stategate's written-call correction to `only`; keep the `repl` behavior and leave `on` untouched.
- Remove the workbench's codemode/repl call-shape composition and the tests that guard it; keep rules, skills, OpenSpec, journal, discovery and shell/edit workflow.
- Move the two workbench call-shape requirements to a new stategate requirement and keep the existing written-call requirement unchanged.
- Update both packages' docs only where ownership is named; stategate writes no rule lines.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `machine-script-execution`: remove the two requirements that assign the generic script-call call-shape text to the workbench.
- `stategate-script-door`: add the requirement that pi-stategate composes that call-shape text for a built-in `only` session; the existing written-call requirement already covers `only` and `repl`.

## Impact

- `pi-workbench`: `units/workbench/standing-prompt.js`, related tests, specs and docs.
- `pi-stategate`: `units/stategate/teaching.js`, `units/stategate/index.ts`, written-call and teaching tests, specs and docs.
- Installed copies are refreshed after the checkout suites pass.
