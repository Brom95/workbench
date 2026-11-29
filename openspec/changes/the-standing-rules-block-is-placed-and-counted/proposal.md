## Why

The reader's word of 2026-11-29: he wants the standing rules block strengthened, because a run ignores parts of it. Searched on the internet the same step (pi's search tool, four queries, all returned results; three sources read).

- *Lost in the Middle* (arXiv 2307.03172): a model uses what sits at the beginning and the end of a long context best, and what sits in the middle measurably worse. The machine's rules block is composed as one section among several; where it lands in that composition is a choice nobody has measured here.
- *Instruction-Following Evaluation* (arXiv 2311.07911): instruction-following is measured by instructions whose satisfaction is checkable by deterministic code; the paper's whole point is that unverifiable instructions cannot be scored. The rules of this machine are supposed to satisfy that already - a rule is written only when a check can tell whether it was obeyed - and the rules text is not audited against that promise.
- A practitioner reading (dev.to, *The Model Ignores Part of a Long System Prompt*): a prompt with forty rules does not have forty honoured, and an emphatic addition makes the rest slightly worse. The machine's rules text grows and is bounded only by characters - 12,170 against a 12,300 bound - never by the number of rules a run is asked to hold.

## What Changes

- The composed prompt places the standing rules section where the model reads it best - at the end of the composed sections, beside the text of the turn - and the position is stated in the composition rather than left to section order accident.
- The standing measure reports the number of rules the block carries beside its characters, and the bound becomes a pair: characters and rules. Growing the count names a rule that becomes a mechanism or is withdrawn.
- Nothing is added to the text itself here: this change is about where it stands and how big it is allowed to be, which is what the reading says is worth changing.

## Capabilities

### Modified Capabilities

- `agent-instruction-voice` - the standing rules text a run is greeted with carries a bound on its rule count beside its length, and its position in the composed prompt is stated.

## Impact

- The rules composition in the kernel and the length budget it measures (`measure/rules-length-budget.json`).
- No new tool, so no per-request cost beyond what the block already pays.
- The figure this change moves: the number of rules a run is handed, currently uncounted; and after the move, the same failure families `measure/wrapper-call-scan.py` counts.