# Tasks

## 1. A test names the journal file the workbench writes, and is run red while the journal rides the process error stream

- [x] 1.1 The test names the journal address the machine resolves and the line it appends, and is run before any journal module exists
  Measured 2026-12-03: Red taken in a detached worktree of HEAD 0999d0a with only the test file copied in: "error: Cannot find module './journal.js' … 0 pass, 1 fail, 1 error" - no journal module stood anywhere in that tree. Green against the working tree: bun test --timeout 30000 units/workbench/journal-stands-in-a-file.test.mjs -> 4 pass, 0 fail. The test names journalFileOf(deps) - <agentHome>/journal/workbench-<day>.log - and journalAppend(deps, line).
- [x] 1.2 The test refuses a journal line that reaches console.error or standard output, and is run red while `defaultDeps` writes with console.error
  Measured 2026-12-03: The case "a journaled act reaches neither the process error stream nor its standard output" holds process.stderr.write and process.stdout.write while deps.log journals one act, and passes; the same test file run in the HEAD worktree, where defaultDeps journals with console.error, answers 0 pass, 1 fail, 1 error because the module it calls did not exist there. grep -rn "console\.error" units --include='*.ts' --include='*.js' over non-test files answers 1 line, and that line is the comment at units/workbench/journal.js:4 saying why the line is not written with console.error.

## 2. The journal file stands at one address for every run of the machine and is appended as each line is produced

- [x] 2.1 The journal module appends one line per act to `<agentHome>/journal/workbench-<day>.log` the moment the act is journaled
  Measured 2026-12-03: units/workbench/journal.js exports JOURNAL_DIR_NAME "journal", JOURNAL_FILE_PREFIX "workbench-", JOURNAL_DAY_BOUND_LINES 2000, journalFileOf(deps), journalAppend(deps, line). journalAppend resolves the address from deps.agentHome(), mkdirs journal/, and appendFileSyncs "<ISO time> <one line>" in the same call that journals the act - the test reads the file back in the same tick, so no close path waits for it. A journal that cannot be written is left un-written rather than thrown at the run, so the journal never stops the act it records.

## 3. No workbench journal text reaches the error stream or the standard output the client draws with

- [x] 3.1 `Deps.log` in `defaultDeps` reaches the journal file, and every `deps.log` call site is read to confirm none writes to a stream
  Measured 2026-12-03: units/workbench/index.ts defines the workbench log as journalAppend(depsRef(), line) and makeDeps rebinds it to the merged deps unless the caller names its own log; units/workbench/kernel.js defaultRulesSource defines it as journalAppend(kernelSource, line). 85 deps.log call sites (non-test) stand unchanged - only the two definitions moved - and 3 journalAppend call sites now exist: index.ts defaultDeps, index.ts makeDeps, kernel.js defaultRulesSource. Both were the only console.error writes in the shipped units.

## 4. Each day's journal stands in its own file, stays bounded, and names the lines it dropped

- [x] 4.1 The day's file is separated, held inside a named bound, and carries the line naming what was dropped
  Measured 2026-12-03: One file per day: journalFileOf(deps) names journal/workbench-<YYYY-MM-DD>.log. 2050 acts journaled into a scratch agent home leave the day's file at 2000 lines - the notice plus the 1999 newest acts (acts 52..2050 held, acts 1..51 gone) - and the notice reads "journal bound: 51 oldest line(s) of this day's journal have been dropped to hold the file at 2000 lines", counting forward from the notice the previous rewrite left so the file states the whole loss and not only the newest cut. The bound 2000 was read off this machine's own journal: the busiest day measured carries 135 journaled notices over 591 tool calls (openspec/notes/sessions.md).

## 5. Both units are re-installed and the whole gate answers with no failure and no typecheck error

- [x] 5.1 The installed copies of both units are re-installed and `--check` answers no differs and no missing
  Measured 2026-12-03: No installed file was locally edited - every .installed-record hash matched its installed file before the install. The new module had to be named in collect_shipped (install-extension.sh line 76) before an installed copy held it: the first install left the installed tree without units/workbench/journal.js and bun --check on the installed index.ts answered "TS2307: Cannot find module './journal.js'". After ./install-extension.sh --force: --check answers declared ~/.pi/agent/packages/pi-workbench, "rules: 0 missing, 0 retired lines still standing", "settings: 0 written, 3 already standing", exit 0, and no differs or missing line. bun --check on the installed copies of index.ts, kernel.js, journal.js, openspec-core.js -> exit 0 each with no error text.
- [x] 5.2 `bun test` over the whole unit answers 0 fail and `npx tsc -p tsconfig.json` exits 0
  Measured 2026-12-03: bun test --timeout 30000 -> 657 pass, 0 fail across 98 files; the same suite at HEAD 0999d0a measured 653 pass, 0 fail, so the 4 journal tests are the whole addition. npx tsc -p tsconfig.json -> exit 0, no diagnostic.
