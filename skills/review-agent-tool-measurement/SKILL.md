---
name: review-agent-tool-measurement
disable-model-invocation: true
description: How a claim about a tool is carried by something the repository can re-run - reading the session's
  own history, the four numbers of a realistic task, the reachability probe and its traps, the classifier bugs,
  and the gate a skill edit is measured through. Use when a tool review needs its evidence, or a claim about a
  tool has to be stated with a number.
license: MIT
---

# How a tool claim is measured

## When this skill applies

A finding of a tool review has to be carried by a re-runnable measurement, or a review is about to start and
has to read what was measured before it.

## Read what was already measured

A repository that takes this seriously keeps dated research notes next to the change that made the claim
(commonly `research-*` files inside a change directory). Read the newest one that touches tools. Re-measure its
numbers if you intend to disagree with them; do not re-argue a number that is still reproducible.

## What following it consists of

**A claim about this machine is carried by something the repository can re-run.** A named test with its result, a
file read back after the write, or a document with its address - one of these stands beside the claim. A finding
nothing can re-run is stated as read off the shape of the code and named as such, and is not dressed as a
measurement.

**Offer the analysis after the reader's run, and draw conclusions from that run alone.** The moment a tool review
is worth doing is the moment his run has just ended: its history holds the calls the tools actually received.
Older journals are not evidence about this surface - a session that ran before a description existed cannot say
what the description changed, and stitching one in makes the number mean two machines at once. Say plainly when
the current run cannot show a gain, instead of borrowing one.

Pick realistic tasks taken from how the tools were actually used - not toy prompts - and for each record four
numbers: tool calls made, calls that were wasted (a refused call that was not the point of the task, a retry
after a wrong parameter, a shell run that the tool existed to replace, a shell read of a file a tool exists to
count), refusals that were expected, and tokens the answers carried. Where the change landed inside the run,
split the run at that point and quote both halves; where it did not, quote the one half and say what it can and
cannot show. A claim about a tool that has no number beside it is a preference, and says so.

**Read the history, do not rebuild the harness.** The session already wrote everything: pi keeps one JSONL per
session (`$PI_SESSION_FILE`, or the newest under `~/.pi/agent/sessions/*/*.jsonl`), one entry per message, with
assistant `toolCall` blocks (`name`, `arguments`) and `toolResult` entries (`toolName`, `isError`, text), and
`usage` on each assistant message. A program of a hundred lines that walks those entries, splits the session at
every message the reader sent, prints the four numbers per window and a histogram of the last 50-100 calls with
the wasted ones spelled out - is the whole instrument. Keep it a hand tool: no package declaration, no install
step, no hook, no rules line, and it writes nothing, so `git status --porcelain` is byte-identical after a run.

**Settle a reachability claim with a probe, and quote what it cost.** A claim that a tool the model is not shown
is still reachable is settled by starting one session of the harness with the tools that read the filesystem
withheld, asking that tool by its exact call, and quoting three things: the project the probe ran in, the tools
it was denied, and the number of calls it took. Measured 2026-11-17 in another project's checkout, run with
`--exclude-tools read,edit,write,bash,ls,grep,find`: the hidden tool was reached in **one call**, and asked twice
of its own surface counts the probe printed **7 of 11 tools declared before any search and 11 after one
`tool_search`** - that is the price of a search as a number rather than a feeling. Two traps in the shape of the
probe itself: on this machine the run is wrapped in `timeout <n>`, so a counter anchored on a bare harness name
misses it; and a probe started from inside a script leaves no tool call of its own in the parent transcript, so a
nested-run count taken from shell calls alone is a floor and must be reported as one. A reachability claim with
no probe behind it is a reading of the harness's documentation, and is labelled as that.

**A quick statistical look is enough, and the recommendation comes from reading, not from a verdict.** Read the
wasted lines. Each one says which sentence of which description failed, and that is the finding. A script may
decide whether a task's outcome holds; it does not decide what to improve.

Two ways this goes wrong, both sighted. A classifier that matches a program's name anywhere in a command counts
`openspec/changes/` and prose quoting `openspec list` as shell runs - match the verb that follows the program.
A classifier that matches the word "refused" in any tool's output counts an editor's own error text as a tool
refusal - refusals are the contract of the tools that give one, so scope the match to them. When the first run
prints a number far out of line with the calls you remember making, the classifier is the bug.

Where a claim can only be seen on the installed machine (what a running process loaded, what its log said), read
what the machine already printed. Do not drive a live service to produce evidence.

**A skill edit is measured on both sides, the same way a tool edit is.** A skill is a tool whose interface is
prose, so the same gate applies: read the skill's shape on both sides - characters, the share of sentences longer
than 140 characters, and whether the three parts are present (when the skill applies, what following it consists
of, where it ends) - with the old text and with the new, and quote both rows in the row that closes the edit. An
edit that names only the shape after itself says what it likes and nothing about what it cost or what it fixed.
The reading that gate was built on stands in the archived change skills-carry-their-end-and-a-measured-edit-gate:
four skills moved from `parts missing: 5` to `parts missing: 0`, and each row quoted its pair of rows.

## Where this skill ends

It ends when the claim stands beside what a later review re-runs - the test named, the file read back, the
document with its address, or the probe with its three quotes - and the record line says which of them.
