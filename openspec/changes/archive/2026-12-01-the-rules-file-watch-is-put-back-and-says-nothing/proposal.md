# Proposal: The rules-file watch is put back and says nothing

## Why

The reader's tap of 2026-12-01 - «Вернуть молчаливым», answering the question «Возвращать ли вотчер за файлом правил?» - puts the watch over the live rules texts back, in a form that rebuilds what a run works in and writes nothing into the
conversation. The watch removed on 2026-12-01 by task 2.4 of `change-artifacts-are-written-by-the-tools-that-own-them` did two things at once: it dropped the held reading, and it told the run. His word keeps the first and
cancels the second. Measured from `journalctl --user` over 2026-11-25 00:00 - 2026-12-02 00:00: the watch opened in 128 sessions (`rules watch: watching ... for the life of this session`) and reported 256 moves of the live rules
text; since the removal, a move is met only by the next composition.

The reading also found a hole in the old shape, measured rather than assumed: the removed watch returned early unless the changed file was named exactly `RULES.md` (`git show HEAD:units/workbench/index.ts`, the filter line inside
`openRulesWatch`), while the machine's rules text stands in the same directory - `ls` names both `~/.pi/agent/RULES.md` and `~/.pi/agent/MACHINE_RULES.md`. A manual edit to the machine's text was therefore not
noticed by the watch at all, which does not hold the reader's words «пользовательских или машинных».

## What Changes

- The watch over the home of the live rules texts is restored: opened when a session starts, closed when it ends, none opened from the factory.
- The watch stops choosing the file by name. Any change in that home drops the held readings of both rules texts and marks the standing text out of date.
- **BREAKING** for the shape of the notice: the watch writes nothing into the session. No custom message about moved rules is produced, and the moved-text fact is spent on the rewrite of the request about to leave, as it is today.
- The rebuild the watch causes is stated for both halves: the next request carries the fresh marked block, and the composed standing text of the next run carries it; pi answers a changed prompt section at a run boundary, and the
request-path rewrite is what carries a change to a run already working.
- The guards return with the changed shape: a new test file for the silent watch over both texts, and the wiring list re-measured with the watch's `session_start` and `session_shutdown` pair standing again.

## Capabilities

### Modified Capabilities

- `rules-reach-a-running-session`: a new requirement states the watch over the home of both rules texts and what it does on a change; `The rules block is checked at the named moments, not only at the start` names the watch as a
  moment again.

### New Capabilities

- None. The watch is a route by which the standing rules reach a running session, which is what `rules-reach-a-running-session` owns.

## Impact

- `units/workbench/index.ts`: the `watchHome` seam of the dependency record and its implementation (watching the home, not the file), `openRulesWatch` and `closeRulesWatch`, and their `session_start` / `session_shutdown` handlers.
- `units/workbench/kernel.js`: nothing is brought back of the notice builder; `forgetRulesReading` is what the watch calls, and it already drops both readings held for a session.
- Tests: a new `units/workbench/rules-watch-carries-no-message.test.mjs`, and `units/workbench/workbench.wiring.test.mjs` re-measured.
- Cost: one `fs.watch` per session on one directory, unref'd so it keeps no process alive; no message is added to any conversation.
