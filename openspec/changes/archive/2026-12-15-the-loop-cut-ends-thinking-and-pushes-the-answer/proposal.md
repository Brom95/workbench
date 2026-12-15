# Proposal

## Why

The thought-loop guard detects a spiral and cuts the generation, but the cut only stops the run: the model's thinking phase is left open and the restart can send the model back into the same thinking that looped. The reader's word is that a cut must not push work forward - it must end the thinking phase and push the model to the answer. The thinking is turned off so the restart generates the answer directly, and turned back on once the answer stands.

## What Changes

- On a cut, the guard ends the thinking phase and pushes the answer: the session's thinking is turned off so the restart run generates the answer instead of re-entering the thinking that looped, and the restart words demand the answer to the reader rather than naming a row of work.
- The thinking level is turned back on at the settle of the run that produced the answer, so the session returns to its own thinking.
- The guard names no row of work and pushes no work forward; the demand is the answer alone.

## Capabilities

### Modified Capabilities

- thought-loop-guard - what the cut's restart does changes: it turns the thinking off to push the answer and turns it back on after, and demands the answer rather than naming a row of work. Detection, the cut, and the bounded restarts are unchanged.

## Impact

- units/workbench/index.ts - the cut's restart turns the thinking off, demands the answer, and turns the thinking back on at the answer run's settle.
- units/workbench/thought-loop-wiring.test.mjs - tests that a cut turns the thinking off, the restart demands the answer, and the thinking level is restored.
- openspec/specs/thought-loop-guard/spec.md - the restart requirement gains the thinking-off-and-restore and the answer demand.