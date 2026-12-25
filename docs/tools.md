# The tools a run works through

The machine runs in `codemode-only` by default - the script door and the finding tools stand for the run, and the
plain tool surface does not. The harness's mode decides which surface a session receives. `on` and `only` hand the
session the built-in script door; `repl` hands it the companion `pi-stategate` package's own door under the same name - a persistent REPL
whose cell state survives between the calls of the session, bounded by a memory bound (512 MiB by default) and a
per-cell timeout (300 s by default). The calls of one turn run one after the other in the same REPL: a second call
waits for the first instead of meeting a refusal. A cell that waits names its wait: its first line carries
`// @options: {"timeout_ms": N}`, the one field the door carries of the options line. The cell's own reach is stateful: a process the cell spawns - a shell, an
interpreter, a worker - stands in a variable the REPL keeps between calls, and the standing text teaches the
pattern. The REPL carries one persistent package directory under the agent home (`$REPL_ENV`): a package
installed there stands across resets and sessions and imports bare from the cell. While the mode is `repl` the built-in codemode stands disabled and stategate's installer keeps the two settings
in step: the extensions carry `-builtin:codemode` while the mode is repl and the entry leaves when it does not.

- `codemode` - the script door, carried by the companion `pi-stategate` package: every piece of work arrives
  through a call the script writes. Its own description and teaching text carry the call shape; the workbench's
  composed text carries rules only.
- `find_tool` - the finding door for a tool the session was not shown: it answers up to three tools that fit the
  work, or says that none fits.
- `agent_files` - the machine-wide agent surface - the extension files, the skills and the rules file a session
  runs on - read out of the installers' own records.
- `agent_rules` - the one channel through which a run writes a rule at the reader's word.
- `python` - the one-shot tool registered by the companion pi-stategate package when it is installed.
- `bg_start`, `bg_status`, `bg_take`, `bg_stop` - the background tools for a step that outlives one turn.

OpenSpec procedure is external to this package: the native CLI and its skills own it, and this package registers
no OpenSpec tool.

## Reader commands

- `/workbench_audit` - audits the installed surface for uncovered items: Pi's configured tools (including foreign extensions and their
  exposure), the available command inventory, and skills in user, project, source and declared package locations. The read-only
  brief carries its scope, inventory counts, item source, state, real route coverage, gaps and non-writing placement proposals.
  Covered items are reported as coverage and are not reopened. The command writes no rules, skills, commands, package files or
  other files.
- `/workbench_audit force` - returns the same read-only brief for every tool and skill, including covered items, so routes,
  meta-skills, categories and retired rule lines can be re-weighed explicitly. It writes no files either.
- `/workbench_init` - performs the installation checks and then invokes the ordinary `/workbench_audit` brief, returning the
  combined report. It is also read-only.

The audit brief is analysed through `audit-surface`: evidence is gathered sequentially, each rule proposal is routed through `place-the-instruction`, and each skill membership change through `build-the-skill-graph`. The skill compares variants and hands the result to the reader for explicit approval. The command and skill remain read-only; any later write is a separate approved action.
