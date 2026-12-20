# Design

## Context

The workbench currently maps every non-`on` mode to its script-only classification, so `repl` receives the generic call-shape block as well as the `pi-stategate` teaching. This change is confined to the mode reading and composition in `standing-prompt.js`; the companion `pi-stategate` change corrects the door's prompt guidelines.

## Goals / Non-Goals

**Goals:**

- Distinguish `repl` from the built-in script-only mode when composing the call-shape part.
- Keep the no-reading behavior and its journal.

**Non-Goals:**

- No change to the content of `callShapePartOf()`.
- No change to the `pi-stategate` runtime or to a new mode setting.

## Decisions

### Gate composition on the raw measured mode

`modeFromHarness` collapses `repl` and the built-in script-only mode into one classification. The composition decision must read the raw mode before that mapping. Changing the global mapping would affect other workbench readings, so it is rejected.

### Keep the generic block for the built-in script-only mode

The built-in door still needs the stateless globals and output rules. Removing the block everywhere would break those sessions, so the block remains only for that mode.

## Risks / Trade-offs

[Other readers rely on the collapsed mode classification] → Change only the call-shape reading, leave `modeFromHarness` and the journal routes untouched, and test raw `repl`, built-in script-only, and empty readings.
