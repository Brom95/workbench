# Proposal

## Why

Every run of every project on this machine re-reads its rules from disk whether or not anything changed: the
composition opens the live rules file and, for the cost figure, the shipped default as well. Measured 2026-11-27,
that composed text is 7167 characters handed to every run, and it is rebuilt from fresh reads each time. Meanwhile
a rule written while a session is already running reaches that session only at its next run - the extension can
rewrite its rules today but cannot tell a running session that they moved.

The reader's word of 2026-11-28 settled the shape: the rules should be recalculated when they change rather than
re-read at every run, a watcher may stand on the file instead, and a changed text should be able to reach the
prompt system in the middle of a session.

## What Changes

- The reading keeps the rules text it already read and re-reads the live file only when that file changed - its
  size and modification time decide, so an unchanged machine pays one stat per composition instead of two reads.
- The extension watches the home of the live rules text for the life of a session: the watch is opened when a
  session starts and closed when it ends, and a factory run that starts no session opens none.
- A change noticed while a run is in flight reaches that run once: the run is told which numbered rules changed,
  and nothing is injected when nothing changed.
- The composition still names the file the text came from and the number of characters it brought, so the cost
  figures the existing guards bound stay measurable, and the shipped default still seeds a state home that holds
  none.
- **BREAKING** for the requirement that governs this text: what may not survive between runs is a rule older than
  a change, not a read. The wording of the rule-reading requirement changes; the behaviour a run is greeted with
  does not weaken.

## Capabilities

### Modified Capabilities

- `agent-tool-review` - the rules a run is greeted with come from the home the installed extension owns and are
  re-read when that file changes rather than at every run; a change noticed while a session runs is carried to
  that session; the cost of the rules text is still stated per file.

## Impact

- `units/workbench/kernel.js` - the rules reading becomes a reading that holds its text against the file it came
  from and re-reads on change.
- `units/workbench/index.ts` - the watch opened at session start and closed at session shutdown, the section
  composed from the held text, and the one notice naming what changed.
- `units/workbench/rules-from-its-own-home.test.mjs` gains the read-count measurement; a new test file guards the
  watch lifecycle and the mid-run notice.
- `rules/machine-rules.md` and the standing text's character bound are untouched by this change: it moves when the
  text is read, not what the text says.
- The installer, the shipped default and the seeded paths are untouched; the live rules file stays the only rules
  text in use.