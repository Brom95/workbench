# Design

## Context

The existing written-call correction in pi-stategate handles harness markup only in repl mode. Its decision currently returns early for a non-`completed` outcome and skips a written call whose name is active and standing in the model's declared set. Most existing tests exercise `bash`, so those two exemptions are not covered for `codemode` or `container`. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Give every written harness call one recovery path, regardless of tool name, argument validity, or tool outcome.
- Include the directly declared script-door tools and request a continuation in the same run.

**Non-Goals:**
- No change to tool declarations, mode gating, ordinary-prose handling, or the per-run correction bound.
- No changes to installed package copies during this planning phase.

## Decisions

1. **Extend the existing correction path.** Message, turn, and settle boundaries already funnel through `writtenCallCorrection`; a separate special case for `codemode` would leave the general case uncovered.
2. **Remove the two outcome/declaration early exits.** Recognition must not depend on argument validity or provider outcome text. Keep the existing guard for a turn that actually ran a successful tool call. A bridge-side correction would be too late because the reader has already received the markup as text.
3. **Keep host-inventory form resolution.** Registered names such as `codemode` and `container` resolve to their script forms; unknown names receive finding guidance without an invented form. Hardcoding only pi's built-in names would not cover extension tools.
4. **Preserve the per-run bound and reset.** The two-ask bound and per-name suppression prevent correction loops; an unbounded correction path is rejected.

## Risks / Trade-offs

- [Risk] Existing tests do not cover the old standing-declaration exemption. → Mitigation: add failing checks first for declared `codemode`/`container`, valid and malformed bracket markup, and a non-`completed` outcome; change only tests whose use case changed.
- [Risk] A repeated written name can remain suppressed by the per-name bound within one run. → Mitigation: retain and test the bound and its reset; do not claim unlimited retries are corrected.
- [Risk] Local-path package installs do not update automatically. → Mitigation: explicitly apply, reinstall the fresh local packages, and verify a live run.

## Migration Plan

1. Apply the change in pi-stategate and run the focused test plus the full suite.
2. Reinstall the fresh local pi-stategate package, and workbench only if the applied change requires it; verify that a written `codemode` call produces an in-run correction and continuation rather than reader-visible text.
3. Roll back by reinstalling the previous package versions; no other data migration is involved.
