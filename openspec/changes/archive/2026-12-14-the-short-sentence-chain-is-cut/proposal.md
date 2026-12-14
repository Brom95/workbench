## Why

The model loops in its thinking as a chain of short low-entropy sentences — «давай пересмотрю», «давай посмотрю на X», «ОК», «давай сделаю» — circling the same object without advancing, until it finally declares the stall («я застрял», «going in circles»). The reader's word of 2026-12-14: the loop is a set of short sentences with low entropy, and it must be cut before the declaration, not after it. The journal of 2026-12-14 shows the guard cutting these loops only at the declaration scan — the chain of filler is already burned by that moment. The reader chose the early cut of the chain, accepting some false cuts on healthy reasoning.

## What changes

A new scan in the thought-loop guard watches the assistant message for a chain of short low-entropy sentences and answers that the generation looped when such a chain forms in the recent tail of the block. The cut and the restart that follow are the guard's own: the generation is cut at the moment of detection, and the model is told it looped and owes the reader an answer or an exit. The scan stands beside the tail, stall and declaration scans; the reader's scope of 2026-12-09 holds — tool calls stand outside the watch.

The scan's bounds — the short-sentence length, the minimum chain length and the maximum repetition ratio — are read from the environment, with defaults in the pure module, as the guard's other bounds are. A configured chain length of zero stands the scan down.

## Out of scope

- Tool-call repetition stays outside the guard's watch (the reader's word of 2026-12-09).
- The cut, the restart words and the restart budget are unchanged; the chain scan feeds the same machinery.
- The tail, stall and declaration scans keep their watches unchanged.
