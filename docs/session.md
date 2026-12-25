# A session under the workbench

Nothing is typed to start it: a new pi process loads the package and the session stands differently.

- The run is greeted with the workbench's composed text - the reader's rules and the machine's catalogue. When
  pi-stategate is installed, its teaching block adds the script-door description under `only` and `repl`; the
  workbench composes no codemode/repl call-shape part. The session works through the script door: the plain tool
  surface does not stand for it.

- A rule routes the run: code work opens `working-with-code`, a step that outlives one turn goes to the
  background skill, and any research opens `research-and-analysis` before its first read or search.
- OpenSpec work uses the native CLI and its reader-owned skills; the workbench registers no planning tool.
- `/workbench_audit` returns a read-only audit brief for uncovered items; `/workbench_audit force` returns the same brief
  for all items, including covered ones. The brief names scope, item source, state and coverage and contains only proposals;
  neither command writes rules, skills, commands, packages or other files.
- `/workbench_init` answers what the stand-up is missing - the three settings, the route lines, and the skill
  files those lines name - and then invokes the ordinary `/workbench_audit` brief.

The audit pipeline opens `audit-surface`, routes rule placement through `place-the-instruction` and graph changes through `build-the-skill-graph`, then requests explicit approval. It is a read-only handoff, not a direct write.
