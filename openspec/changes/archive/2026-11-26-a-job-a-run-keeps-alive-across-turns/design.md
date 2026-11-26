# Design

## Decision 1. The measure comes first, exactly as the item asked

The reader's item F1 of 2026-11-23 names the measurement before the feature: how much wall time a run spends
waiting inside tool calls. Nothing in this repository answers it today - measure/session-scan.mjs counts calls per
session and names no duration. The change builds that number before it builds anything else, and the second half of
the change is the decision the number makes.

## Decision 2. A wait is measured between the call and its result, from the session store's own timestamps

A session transcript entry carries an ISO timestamp; an assistant entry holds the toolCall blocks with their call ids
and the toolResult entry names the same id in toolCallId. The wait for one call is the difference, and a session's
wall time is from its first entry to its last. Rejected: a wrapper timer around each door call - it would measure
this repository's doors only, and the item asks about a run's waiting, which includes every tool the harness answers.
Rejected too: sampling - the transcripts already hold both ends of every call.

## Decision 3. One call per script, several calls per script, is already parallel; a job that outlives a turn is not

QuickJS gives Promise.allSettled and Promise.race over the tool-call promises inside one script - what a run already
uses. A job that outlives the turn needs something no script gives it: a process that survives the settle, and a way
back into the conversation that started it. Which of the two the number supports is decided in row 2.1, and the
outcome is written here rather than in a new capability the measurement did not ask for.

## Decision 4. If the number says parallelism, the change ends in prose and a standing measure

The capability background-tasks is written only if the measurement says a job must outlive a turn. If it says the win
is inside one script, this change's spec delta states the measure as a standing requirement of agent-tool-review -
its numbers, its window and the command that re-takes them - and no extension unit is built. The proposal's
Capabilities section is rewritten to say which of the two happened, so an archived change does not leave a capability
no delta ever claimed.

## Decision 5. The number answered: the win is inside one script, so no task door is built

Measured 2026-11-26 with `bun run measure/tool-wall-time.mjs --since 2026-11-18` over
`~/.pi/agent/sessions`: 48 sessions, 14679 answered calls, 297549.37s waited of 746406.75s wall time
(39.9%), median wait 1.14s, 95th percentile 39.58s, and 12749 of those calls - 86.9% - answering within ten seconds.
A turn's waiting is therefore a crowd of short calls, and QuickJS already lets one script hold several of them at
once with Promise.allSettled and Promise.race, which is how this repository's runs are written today. The long band -
449 calls over a minute, 79.3% of the waited time, 448 of them codemode - is not a crowd of jobs a door could have
backgrounded: it is a handful of spans in one tool, and the two largest (24132.77s and 17387.36s) sit in sessions
whose entries continue across a restart. So the item's conditional half is answered "no", the capability
`background-tasks` is dropped from the proposal, and this change ships the measure only.

## Decision 6. What the long band cannot tell, written down rather than smoothed over

A wait here is measured between the entry that asks a call and the entry that answers it, because those are the two
timestamps the transcript holds. That span cannot distinguish three things the decision would want apart: a tool that
computed for an hour, a call asked before the process was restarted and answered after it, and a call that waited on
the reader (the single `ask_user_question` call in the band waited 318.27s). The measure names what it cannot
attribute - it counts calls asked and never answered (14 in the window) instead of inventing their wait - and any
narrowing of the band into "computed" against "waited through a restart" is a further change, on the reader's word.
