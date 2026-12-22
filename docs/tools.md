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
- `openspec` - one tool whose `action` carries every read (changes, rows, status, linked, spec, validate,
  doctor), every write (artifact, row, requirement), the work record (close, next, state, ready, note, block,
  unblock, goal, approve), the change lifecycle (new, archive) and the install and root questions (installed,
  update, stores, templates, init).
- `agent_files` - the machine-wide agent surface - the extension files, the skills and the rules file a session
  runs on - read out of the installers' own records.
- `agent_rules` - the one channel through which a run writes a rule at the reader's word.
- `python` - the one-shot tool registered by the companion pi-stategate package when it is installed.
- `bg_start`, `bg_status`, `bg_take`, `bg_stop` - the background tools for a step that outlives one turn.
