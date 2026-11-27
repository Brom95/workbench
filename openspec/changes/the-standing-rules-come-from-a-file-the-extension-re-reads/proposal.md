# Proposal

## Why

Today the machine pays for its rules twice and owns neither text cleanly. Measured 2026-11-27: the rules the
extension composes measure 5111 characters and are string constants inside `units/workbench/index.ts`, so the rules
are source code; the file `~/.pi/agent/AGENTS.md` measures 2653 characters, is greeted by every run, and
its install-record line names a checkout that no longer exists. One 433-character paragraph - a message the reader
sends becomes a row, a rule, or a proposal - stands in both and is paid for twice in every request of every project.
The workbench is also loaded straight from its checkout (the harness settings name the repository path), while the
bridge's extension is installed as its own package: the running workbench has no home of its own to write into.

The reader's words of 2026-11-27, which settled the shape: a file the extension inserts at every run and re-reads
each time it inserts it, so the extension can rewrite the rules and watch their effect - and, as an architectural
rule, the workbench is separated from everything it has created for itself. The extension is currently source
code; once it is installed it must be able to work on its own installed material, which means the text it rewrites,
the records it keeps and the readings it produces cannot live inside the repository that holds its source.

## What Changes

- The rules text becomes two things with two homes. The repository ships a default text in `rules/`, which is
  source and is reviewed like source. The live text stands in the state directory the installed extension owns,
  under the machine's data home, and is read afresh at every run start with nothing cached between runs.
- The live text is seeded from the shipped default the first time it is needed, naming both paths in the journal.
  After that the live file is the rules the machine runs, and the shipped default is what a fresh install starts
  from - not a second copy in use.
- A run can write a rule into the live text through the extension, and the writing refuses a path inside the
  extension's own source tree. The composed answer names the file it read and the characters it brought from it,
  so a rewrite's weight is visible in the figure a guard already bounds.
- A paragraph that stands in both rule texts today is cut from one, so a run is handed it once, and the copy under
  the agent directory is retired. The bridge answers the install record and the installed-surface side in its own
  store (`the-agent-home-rules-file-has-no-source-in-any-repository`).
- The larger separation - the workbench installed as its own package rather than run from its checkout, so its
  installed copy can be worked on as its own material - is named here and carried as its own row group, because
  it reaches the installer and the harness declaration and is not a side effect of the rules file.
- When a rules file is missing or unreadable and the shipped default cannot seed it, the journal names the path and
  this repository's suite fails: a silently empty rules text is the failure this change removes.

## Capabilities

### Modified Capabilities

- `agent-tool-review` - the rules a run is greeted with are read from the extension's own state home at each run
  start and seeded from a default the repository ships; what the extension writes for itself never lands in its
  source tree; the cost of the rules text is stated per file.

## Impact

- `units/workbench/index.ts` - composed rules become a reading, with a seeded state file behind them.
- `rules/` - the shipped default text, source-reviewed, no longer the text in use.
- The machine's data home (`$XDG_DATA_HOME` or `~/.local/share`) gains `pi-workbench/`, the home of the live rules
  and of everything else the extension creates for itself; the settings' cache home keeps the readings it already
  keeps, and the two are named apart.
- `units/workbench/standing-voice.test.mjs` and the bridge's tool-surface budget guard measure the composed text
  today; both gain the per-file figures.
- The bridge installer and the harness declaration, for the row group that installs the workbench as its own
  package: `the-agent-home-rules-file-has-no-source-in-any-repository` in the bridge store answers the record side.