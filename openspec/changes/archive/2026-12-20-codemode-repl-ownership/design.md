# Design

## Context

The 2026-12-19 change moved the custom REPL door, declaration carrier and script-call advices to pi-stategate. Two leftovers remain: `pi-workbench/standing-prompt.js` exports and composes the generic call-shape part when the measured mode is `only`, and pi-stategate's written-call correction answers only `repl`. A built-in `only` session keeps pi's codemode door; stategate must not register a REPL door under that mode.

## Goals / Non-Goals

**Goals:**
- One owner for the codemode/repl call-shape text and written-call correction.
- pi-workbench keeps rules, skills, OpenSpec, journal, discovery and shell/edit workflow.
- The specs name the owner of each behavior.

**Non-Goals:**
- No change to pi's built-in codemode door.
- No new tool declarations and no rule-line edits by pi-stategate.
- No move of the python tool; it is not part of codemode/repl ownership.

## Decisions

1. **Mode-specific teaching in pi-stategate.** Keep the existing repl call-shape variant and add a built-in-`only` variant with the text moved out of the workbench. The teaching payload and handler select a variant from `sessionMode()` and patch only `only` and `repl`; empty mode and `on` receive no stategate patch. Alternatives: leaving composition in the workbench was rejected because it defeats the ownership split; one variant for every mode was rejected because the repl and built-in texts differ.
2. **Move, do not duplicate, the call-shape text and guard.** Copy the heading, lines and composition logic into pi-stategate's teaching module, then remove them and their tests from the workbench. Keep the workbench's rules blocks and working-directory sentence. Alternative: leave a second copy in the workbench and patch it from stategate was rejected because the two copies can drift.
3. **Correction by script mode.** `writesCallsFromScript` returns true for `only` and `repl`, and false for `on` and an empty mode. The existing declared-name readback and correction payload stay unchanged. Alternatives: correction only under `repl` is the current gap; correction under every mode would wrongly touch `on`.
4. **Specs follow ownership.** The delta removes the two workbench call-shape requirements and adds one pi-stategate requirement for the built-in-`only` text. The existing written-call requirement already covers `only` and `repl` and stays unchanged.

## Risks / Trade-offs

- [An empty mode reading receives no teaching patch.] → Keep the existing empty-mode behavior and cover it with a test.
- [The call-shape text can drift if a second copy remains.] → Move rather than copy it and add a guard that the workbench has no call-shape composition.
- [An installed copy can be stale after checkout edits.] → Run both checkout suites before reinstalling, and verify the installed written-call handler.

## Migration Plan

1. Land the checkout edits and tests in both repositories.
2. Run the workbench and stategate suites and typecheck.
3. Reinstall the packages only where the installed bytes differ; verify the installer and the written-call handler.
4. After the reader's review, archive the change and sync the spec deltas to the owning roots.
