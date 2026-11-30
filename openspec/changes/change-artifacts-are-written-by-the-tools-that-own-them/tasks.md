# Tasks

- [ ] 1.1 The tool that owns a change artifact writes its rows and its delta text
  Verify: Red first against today's tool, which only opens and archives a change: a test asks it to add a row to a planted `tasks.md`, to close that row with an evidence line, and to replace one requirement whole in a planted `specs/x/spec.md`; each answer leaves the file readable by `openspec validate --strict` and the test asserts the row text and the heading structure rather than a byte count.
- [ ] 1.2 A write to a change artifact is followed by a shape check that catches a collapse
  Verify: Against a planted artifact, a write that empties the file or drops the `## ` section heading it carried is reported as an incident naming the file and what went missing; a test asserts the incident answer names the file, the shape lost, and the history version it was restored from. Red first against today's path, where the same write leaves a 0-byte checklist and nothing says so.
- [ ] 1.3 A write aimed at a change artifact by another tool is met with advice, and nothing is blocked
  Verify: A test drives a text-replacement write against a file under `openspec/changes/` and asserts the run is met with a note that names the owning tool and the file, that the note's added characters are bounded and quoted, and that the write itself was not stopped; no such note is produced for a file outside that tree.
- [ ] 1.4 The reading reports the collapses it catches, with before-and-after counts
  Verify: The reading quotes the window it covered, the artifacts it checked, and the number of collapses caught, and it carries the count from the session that produced this change: two artifacts damaged, both raised from history, neither caught by a check at the time.
