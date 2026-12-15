# Design

The scans and the worker stand unchanged: the chain scan answers the run as a chain, and the wiring receives the detection as it receives it today. What changes is the wiring's answer to the chain kind.

A chain detection arms a suspect instead of cutting: the wiring keeps `chainSuspect` (the detection) and `runToolCalls` (whether any streamed block of the run carried a tool call). The suspect stands per run and its verdict stands at the settle on the shape of the run:

- the run issued a tool call: the suspect clears, the journal names the clearing, and the generation stands - the deliberation that chains short sentences while it works is work;
- the run settles having issued no tool call: the stall verdict stands. The restart path travels it as it travels a cut: the budget bounds it, the words demand an answer or an exit, the thinking is turned off so the restart run generates the answer, and the level is turned back on at that run's settle. The spent budget tells the model once and the reader once, as it stands today, and cuts nothing - the generation having ended.

The stall verdict cuts nothing: the generation has already ended. The verdict exists so a run that stood still instead of working is pushed back to act, by the reader's word of 2026-12-15 - the mechanism breaks the thought but pushes toward continuing the work.

A risk the bounds carry: a final answer whose text chains short sentences with the unique share under the ratio and carries no tool call would stand as a stall. The chain bound (eight sentences, ratio 0.7) is strict enough that ordinary answers answer nothing, the budget bounds the verdict at two per user turn, and the stall words demand the answer - so the risk is an extra push, not a cut.

The tail, signature and filler detections keep their mid-generation cut: their precision is measured and the cut is what stops their repetition early.

The measurement stands in scratch/chain-verdict-measure.mjs (git-ignored, as this repository's measurements stand): it runs the scan over the red sample and the control transcripts and counts the verdict's separation - cleared runs, stall runs, and the red sample's answer. Its numbers stand in the change's tasks.
