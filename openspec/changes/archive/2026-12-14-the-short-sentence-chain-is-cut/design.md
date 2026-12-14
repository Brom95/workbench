## Context

The guard's three scans today answer different shapes: the tail scan answers a contiguous exact repetition of one unit past the unit bound; the stall scan answers a configured phrase reaching its allowed count; the declaration scan answers the first appearance of a declared stall. None of them answers the shape the reader named — a chain of short low-entropy sentences that circles one object before the model declares the stall. The journal of 2026-12-14 shows those chains cut only at the declaration, after the filler is burned. The reader's further word of 2026-12-14: the guard's watch must not slow the work, and it runs in a separate thread.

## Decisions

**Decision 1 — the chain scan counts short sentences in the recent tail and reads their repetition.** `inspectThoughtShortRun(text, opts)` stands in the pure module beside the other scans. It takes the recent tail of the block, splits it into sentences, keeps the short natural-language sentences (past a short-sentence length bound, starting on a letter, carrying at least two words, mostly alphabetic so code fragments stand out), counts them, and reads their unique share. It answers a loop when the count reaches the chain length the settings name and the unique share stands at or under the repetition ratio the settings name. The answer names the chain's numbers: the count, the unique share and the repeated characters.

**Decision 2 — the bounds stand in the environment, as the guard's other bounds do.** `WORKBENCH_THOUGHT_LOOP_SHORT_CHARS` (the short-sentence length, default 90), `WORKBENCH_THOUGHT_LOOP_CHAIN_MIN` (the chain length, default 8) and `WORKBENCH_THOUGHT_LOOP_CHAIN_MAX_RATIO` (the repetition ratio, default 0.7). A configured chain length of zero stands the scan down, as an empty phrase list stands the other configured scans down.

**Decision 3 — the scan is checked before the declaration scan, so the chain cuts before the declaration.** In `feedBlocks` the chain scan is checked after the tail scan and before the declaration scan. The chain forms before the declaration in the stream, and checking it first means a block carrying both answers the chain, cutting before the model names its stall.

**Decision 4 — the cut and the restart are the guard's own, with words naming the chain.** The chain scan feeds the same cut (`ctx.abort`) and the same restart machinery. The restart words for the chain kind say the model chained short low-entropy sentences instead of converging, demand an answer to the reader or an exit from the loop, and start the run again — the demand the reader's word of 2026-12-14 names.

**Decision 5 — the defaults follow the journal, and the reader weighs the false cuts.** Measured over the December session records, a chain length of 8 with a repetition ratio of 0.7 catches the chains the journal shows while cutting some healthy reasoning too. The reader chose the early cut and accepted those false cuts (his word of 2026-12-14), and the bounds stand configurable so the cut can be tightened or loosened without a code change.

**Decision 6 — the scans run off the generation path.** The reader's word of 2026-12-14: the guard's watch over the thoughts must not slow the work, and it runs in a separate thread. The tail scan is the costliest — it walks the window at every unit length on every streaming update — and on a large block that work stands between the model and its own generation. The wiring moves the scan off the generation path: the accumulated block is handed to a worker and its answer read back, so the generation runs while the scan does. The design owes the tradeoff: the cut lands when the worker answers, a short lag past the moment of detection, so a few more characters of the loop are generated before the cut. The reader weighs that lag against the generation staying unblocked. The pure module keeps its scans pure; the thread stands in the wiring, which owns the worker and the abort.

## Risks

- False cuts on healthy reasoning: accepted by the reader, bounded by the configurable chain length and repetition ratio.
- The unique-share measure is a proxy for entropy: a chain that repeats one sentence reads low, and a chain of varied short sentences reads high and stands down, which keeps the scan on the circling shape.
- The worker lag: the cut lands a short lag past detection, so a few more loop characters are generated before the cut. The reader accepted this against the generation staying unblocked; if the lag proves costly in a live run, the scan can move back onto the generation path with the bounds tightened.
