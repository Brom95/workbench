# Design

## Context

See proposal.md - Why. Two routes carry a rules change into a running session today: the stamp-keyed reading (`rulesReadingOf` in `units/workbench/kernel.js` re-reads when a file's size or modification time moves) and the
composition points that use it - the request guard (`payloadWithRules` replaces a marked block that stands), the run-start standing text, and the compaction summary. What the removed watch added was the *notice* that a change
happened at all, and it chose the file by name.

## Goals / Non-Goals

- Goals: a manual edit of either live rules text is noticed when it happens; the held readings are dropped so the next composition re-reads; nothing is written into the session's conversation.
- Non-Goals: no notice, no journal-driven advice, no measurement of the rules text, no watch on any directory but the home of the two rules texts.

## Decisions

1. **Watch the home, and do not ask which file moved.** The old filter `if (file !== "" && file !== rulesFileName()) return;` skipped every change that was not `RULES.md`, and `MACHINE_RULES.md` stands in the same directory.
   The restored watch treats any event in that home as a reason to drop both held readings. Alternative rejected: watch each file - a watch on a file stops working when an editor replaces the inode (timnew.me, and the same
   lesson in pi's own footer provider quoted in this checkout's comments).
2. **The watch does one thing: it retires what was held.** It calls `forgetRulesReading(deps)`, which clears the readings held for the session - both of them - and marks the standing text out of date. Alternative rejected: any
   message about the move, short or detailed - the reader's word of 2026-12-01 is that the agent is not notified.
3. **The rebuild is the request and the next composed text, not an injected prompt.** Every request this session sends is rewritten with the fresh block before it leaves, which is where a change reaches a run already working;
   the composed standing text is rebuilt at the next run start, because pi answers a changed prompt section at a run boundary. Alternative rejected: trying to change the prompt mid-run - the harness does not answer it that way.
4. **The watch lives with the session and never with the factory.** Opened by `session_start`, closed by `session_shutdown`, `unref`'d so it keeps no process alive, exactly as the removed one did. The checkout quotes pi's
   documentation forbidding a watcher started from the factory; the upstream text was not reachable in the explore reading and that is recorded rather than smoothed over.
5. **The journal keeps its line, the conversation does not.** A watch event writes one journal line naming the file and what was dropped: a journal is the machine's record, not a message to the run.

## Risks / Trade-offs

- [An event for an unrelated file in the same home drops the held readings] - accepted: the cost is one re-read of each rules text at the next composition, and `rulesReadingOf` re-reads only when the file's stamp actually moved.
- [A write that leaves the stamp unchanged] - the watch is what catches it: the reading is dropped on the event rather than waiting for a size-and-time comparison.
- [A session that outlives a moved rules file and never composes again] - accepted: nothing is pushed into a conversation that is not sending a request.
