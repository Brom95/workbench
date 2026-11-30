# Tasks

- [ ] 1.1 The tool that owns a change artifact writes its rows and its delta text
  Verify: Red first against today's tool, which only opens and archives a change: a test asks it to add a row to a planted `tasks.md`, to close that row with an evidence line, and to replace one requirement whole in a planted `specs/x/spec.md`; each answer leaves the file readable by `openspec validate --strict` and the test asserts the row text and the heading structure rather than a byte count.
- [ ] 1.2 A write to a change artifact is followed by a shape check that catches a collapse
  Verify: Against a planted artifact, a write that empties the file or drops the `## ` section heading it carried is reported as an incident naming the file and what went missing; a test asserts the incident answer names the file, the shape lost, and the history version it was restored from. Red first against today's path, where the same write leaves a 0-byte checklist and nothing says so.
- [ ] 1.3 The skill that teaches artifact writing names the owning tool, and the reading reports which path a run took
  Verify: The skill text read from `skills/openspec-artifact-writing/SKILL.md` names the owning tool as the way to add a row, close a row with its evidence, and replace a delta requirement, and offers no hand-edit path beside it; the standing reading over the machine's records answers, for a named window, how many checklists were written by the owning tool and how many by another tool, quoting the counts. A test asserts nothing about blocking: no call is stopped.
- [ ] 1.4 The reading reports the collapses it catches, with before-and-after counts
  Verify: The reading quotes the window it covered, the artifacts it checked, and the number of collapses caught, and it carries the count from the session that produced this change: two artifacts damaged, both raised from history, neither caught by a check at the time.
