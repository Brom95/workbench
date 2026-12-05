---
name: review-agent-tool-measurement
disable-model-invocation: true
description: How a claim about a tool is carried by evidence the repository can re-run - a named test with its
  result, a file read back after the write, or a document with its address - and what a finding nothing can re-run
  is named as. Use when a tool review needs its evidence, or a claim about a tool has to be stated beside what
  re-runs it.
license: MIT
---

# How a tool claim is measured

## When this skill applies

A finding of a tool review has to be carried by something the repository can re-run, or a review is about to
start and has to read what was measured before it.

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

**Read the record the session already wrote; do not rebuild the harness.** pi keeps one JSONL per session
(`$PI_SESSION_FILE`, or the newest under `~/.pi/agent/sessions/*/*.jsonl`), one entry per message, with assistant
`toolCall` blocks (`name`, `arguments`) and `toolResult` entries (`toolName`, `isError`, text), and `usage` on
each assistant message. The record is read with the ordinary read tools of the session, and a finding is stated
from what it holds; a number that record cannot show is not taken from an instrument built to show it.

Where a claim can only be seen on the installed machine, read what the machine already printed: the installed
copy of the extension, its skills and its rules file is read with `agent_files`, and what a step wrote into the
journal is read where it stands. A claim about what the *running* process loaded is settled after `restart_host`
ends the one process answering this session - the restart is what makes the installed copy the copy the run works
in - and the row that closes the measurement quotes the restart among the costs. Do not drive a live service to
produce evidence.

**A skill edit is measured on both sides, the same way a tool edit is.** A skill is a tool whose interface is
prose, so the same gate applies: read the skill's shape on both sides - characters, the share of sentences longer
than 140 characters, and whether the three parts are present (when the skill applies, what following it consists
of, where it ends) - with the old text and with the new, and quote both rows in the row that closes the edit. An
edit that names only the shape after itself says what it likes and nothing about what it cost or what it fixed.
The reading that gate was built on stands in the archived change skills-carry-their-end-and-a-measured-edit-gate:
four skills moved from `parts missing: 5` to `parts missing: 0`, and each row quoted its pair of rows.

## Where this skill ends

It ends when the claim stands beside what a later review can re-run - the test named with its result, the file
read back after the write, or the document with its address - and the record line says which of them.
