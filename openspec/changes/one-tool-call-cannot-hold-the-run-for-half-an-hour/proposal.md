# Proposal

## Why

Two standing readings over this session's own record (read 2026-11-30) put the run's waiting in a tail it cannot account for. `measure/tool-wall-time.mjs`: 19310s waited inside 3779 tool calls - 8.8% of the record's wall time - with **33 calls over 60s carrying 10723s** of it, the longest single call **1771s**, and **2 calls asked and never answered**. `measure/wrapper-call-scan.py`: "the tail holds 59% of what the run waited inside tools", "longest call: 1771.2s (10% of the wrapper wall time)".

One call in a thousand held a tenth of the run's waiting. The record does not say which door that wait sat in, and that is the second half of the finding: a wait this large is not visible to the run while it happens, and nothing bounds it. A run cannot budget a step it is not told the size of.

## What Changes

- Every call through the script wrapper carries a bound, with a default named in the catalog line the run is handed; a call that reaches its bound is answered as a cut - the class the machine already has, "call cancelled or cut by its bound" - naming the bound it reached and what to do next (split the step, narrow the ground it reads, or send it to a background run).
- A step that is known to be long is sent to a background run rather than held in one call; the catalog line says so where the bound is reported.
- Tests stand beside the bound: a planted call that exceeds its bound answers as cut and names the bound; a planted call under its bound answers normally.

## Capabilities

### New Capabilities

- `bounded-tool-waits`: no single tool call holds a run past a named bound, and reaching the bound is reported as a cut with the next step named.

### Modified Capabilities

- none

## Impact

- The bound belongs where the wrapper answers - the workbench extension's codemode-mode surface and the catalog line it hands the run - with tests beside it in the same unit.
- The numbers this change is meant to move: the over-60s band count and its share of waited time, and the count of calls never answered - today 33, 10723s of 19310s, and 2 - re-measured by `measure/tool-wall-time.mjs` and `measure/wrapper-call-scan.py` over the next window.
- No task rows are written here: the row this finding would deserve is a recommendation the reader names.
