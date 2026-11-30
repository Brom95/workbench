# pi-workbench - agent rules

## What this repository is

The workbench extension for pi processes: the tools that read a project's own planning (OpenSpec), the guards over a
run's written work, the machine's measures, and the skills that carry the pipeline. It works without any particular
project's bridge, so it names no project's daemon, socket or bridge in its sources.

## Shape of the code

- `units/workbench/index.ts` is the pi glue; `units/workbench/openspec-core.js` is the pure table behind it (no
  filesystem, no child process) and is tested on its own.
- `units/workbench/kernel.js` is the kernel, kept apart from what the workbench produced: the live rules text and the
  home it lives in, the seeding from `rules/machine-rules.md`, and the composition of the standing rules a run is
  greeted with. It names no OpenSpec verb and imports no verb code, `index.ts` imports it, and
  `units/workbench/kernel-boundary.test.mjs` fails when a verb reaches back into it or when the reading is held in
  both files. Work on the rules text lands there, not in the glue.
- The running copy is an installed package: `bash install-extension.sh` writes
  `~/.pi/agent/packages/pi-workbench` with a per-file record, `--check` answers what differs from this checkout, and
  the checkout declaration is taken out of the harness's package list. A new pi process is what picks up a refreshed
  copy, so a change to `kernel.js` or `index.ts` reaches a daemon only after its process restarts.
- The live rules text every run is greeted with is one file the reader edits: `~/.pi/agent/RULES.md` (row 1.1 of
  the-rules-file-is-one-file-in-the-agent-home). It is the source of all machine rules: this checkout ships no rules
  text (row 2.1 - `rules/machine-rules.md` was removed on 2026-11-27), and a machine whose rules file is missing is
  told which file is missing instead of being handed rules the extension composed. The one rules text the checkout
  does name is `rules/skill-and-tool-rules.md`: the rule lines that bind the workbench's own skills and tools, which
  `install-extension.sh` writes into the live file, each missing line appended once and no other line touched (the
  reader decided this on 2026-11-30). No part of the extension reads that list, and
  `units/workbench/rules-from-its-own-home.test.mjs` keeps it so. A rule the reader asks for is written into the live
  file - `openspec_write` with `action: rule` and the file path - and reaches the run that is already going: the watch
  notices the write, the next composition carries it, the
  request the running agent is about to send is rewritten with it, and the run is told once which rules moved.
  `~/.pi/agent/APPEND_SYSTEM.md` and the rules text formerly under `XDG_DATA_HOME/pi-workbench/rules/` were compiled
  into the one file on 2026-11-27 and removed; `units/workbench/rules-compiled-into-one-file.test.mjs` refuses a
  machine that grows a second global rules text back.
- `bun units/self-review/review.mjs --store=<root>...` reads this machine's own session records, groups the failures
  a script run made by family, says which families a finished change guards, and states the change a repeating family
  deserves. It opens nothing and writes nothing: whether a proposal is worked is the reader's decision.
- The package is `"type": "module"`. The pure module exports an ES default (plus the one name its measure imports
  directly), and every importer uses `import`. A CommonJS `require` of it answers `core.countRows is not a function`,
  and 94 tests then fail on the shape of the import instead of on behaviour (measured on 2026-11-26).
- `bun test --timeout 30000` is the suite; `bun run typecheck` (typescript and @types/node as devDependencies) checks
  the glue. A tsconfig that no dependency can run is a promise not kept: the first `tsc` run here printed only npx's
  "not the tsc command you are looking for" (2026-11-26).
- Instruction text this repository writes - the standing rules read from the live rules text the kernel module
  reads, the text a run is given at
  its start, and a tool's own description - is plain English: tools are tools, actions are actions, a decision belongs
  to the reader who made it, and a rule states its rule instead of retelling the incident that taught it.
  `units/workbench/standing-voice.test.mjs` fails when vocabulary that invents its own names for those things returns,
  and it reads the repository `AGENTS.md` files the same way.

## Settings this unit reads, and the names a running machine must carry

The unit reads its own setting names, every one of them prefixed `WORKBENCH_`: `WORKBENCH_OPENSPEC_BIN`, `WORKBENCH_OPENSPEC_TTL_MS`, `WORKBENCH_OPENSPEC_TIMEOUT_MS`, `WORKBENCH_OPENSPEC_MAX_ANSWER`, `WORKBENCH_SURFACE_READING_TIMEOUT_MS`, `WORKBENCH_INSTALLER_CHECK_TIMEOUT_MS`, `WORKBENCH_SELF_RESTART_WINDOW_MS`. Its own output lines carry the tag `[workbench]`. The OpenSpec version it last read is kept in one record, at `~/.cache/pi-workbench/openspec-tool-state.json` (under `XDG_CACHE_HOME` when that is set).

These names and that record used to carry the bridge's prefix and the bridge's directory: the state file used to stand at `~/.cache/pibot/openspec-tool-state.json` and now stands at `~/.cache/pi-workbench/openspec-tool-state.json`, and the settings were `PIBOT_OPENSPEC_BIN`, `PIBOT_OPENSPEC_TTL_MS`, `PIBOT_OPENSPEC_TIMEOUT_MS`, `PIBOT_OPENSPEC_MAX_ANSWER`, `PIBOT_SURFACE_READING_TIMEOUT_MS`, `PIBOT_INSTALLER_CHECK_TIMEOUT_MS`, `PIBOT_SELF_RESTART_WINDOW_MS`. A machine that still sets one of them loses the value, because this unit reads the new name: the running process now says which name it does not read, and moves the record left at the old path. Carry each value to the `WORKBENCH_` name and delete the old setting.

The bridge's own settings keep the bridge's prefix — `PIBOT_DRAIN_WINDOW_SECONDS`, `PIBOT_LEAVING_MARGIN_SECONDS`, `PIBOT_RESTART_PROJECT_DIR`, `PIBOT_SYSTEMD_UNIT`, `PIBOT_RESTART_CONTROL` belong to the pibot repository and are not renamed here.

## A store is a repository, and a call may name one

Each OpenSpec root this machine keeps registers itself as a store (`openspec store register <path>`). A tool call that
names one - `openspec_read { action: "changes", args: { store: "pi-workbench" } }` - reads that repository: the flag
goes on the CLI line and the files the tool reads come from the store's own root. A store id the machine does not
register is refused with the ids it does know, and is never answered from the session's own directory: that fallback
was the bug, where the argument passed the argument check and was dropped, so a call naming pi-workbench answered with
another repository's changes.


## A spec stands where the code that answers it stands

The requirements that state what the OpenSpec tools, the run-start surface and the tool-review skill do live here, in
`openspec/specs/openspec-workflow-access` and `openspec/specs/agent-tool-review`, moved 2026-11-26 from the bridge
repository by `2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them` while its pair
`2026-11-26-the-bridge-stops-describing-tools-it-does-not-write` carried the matching removals and retired those two
capabilities there. A requirement moves when its own text names a tool this unit registers or the surface this unit
composes; it stays where the bridge is, when its text names a tool the bridge registers
(`restart_host`, `journal`, `next_session`, `ask_user_question`). Moved text is copied whole and
checked byte-for-byte (`measure/spec-move-split.mjs --check-copy`, `--check-pair`), never retyped on the way; an
archive that empties a capability declares `retire_capabilities: true` in the change's `.openspec.yaml`.

## The finding call is priced, and the price is in the message

`tool_search` stays withdrawn from a codemode-only session's declared tools: measured 2026-11-26 in fresh processes
(`measure/tool-discovery-probe.mjs`), a tool the session was not shown was reached in 1 call with the finding call
declared and in 1 call with it withdrawn, and `tool_search` was used 0 times on either route. The probe's arm that
needs the call declared asks for it with `WORKBENCH_KEEP_FINDING_CALL=1`, and the journal names the switch rather
than leaving a silent hole. Re-price it before changing the choice, not from intuition.

## The run-start message has two figures, and only one is bounded

The guard over the composed notice bounds the *fixture's* composition - 3425 characters against the 3500 it holds.
The machine's own notice measured 6543 characters over 8 named tools on 2026-11-26, because it names every hidden
tool and the tools of three declared units. Quote both figures when the size of the run-start text is the question.

## Where a reader message goes

A message the reader sends during work becomes one of three things before the run goes on: a row or a note in an open change, a rule written into a rules file the run names, or a new change proposal; the run's final message says which one it became and where it stands. A rule written into a rules file is one sentence, in the voice that file already uses; the writing tool appends it to the file the run names and creates the file when the project holds none, and it refuses a rule the file already carries.

- A task row that asks for a live or end-to-end run of the whole system is added to a checklist only on the reader's named word.

## What a habit every project's runs must follow rides in

A behaviour every project's runs must follow ships in the extension the harness loads - the standing rules it composes and the text its tools carry - because that text reaches a run in any project. A repository's own rules file carries what belongs to that repository, and never a second copy of a habit the composed rules already carry.

The session analysis is one of them, and it reaches a run through the kernel rather than the live rules text: the offer states that an analysis is aimed at a harness that works faster and fails less and names the shipped skill `session-harness-analysis`, which carries how the reading is done. `~/.pi/agent/RULES.md` holds no analysis rule and is not where one is added (archived 2026-11-29 as `2026-11-29-the-analysis-rules-live-in-a-skill-the-offer-names`).

## A probe or a one-off measure dies with the row that used it

A script written to see one fact for one row is removed by the row that closes it. The number it printed is already
quoted in that row's evidence, and a kept probe reads to the next run as standing machinery: `measure/rules-mid-run-
probe.mjs` looked like a standing probe of the rules path until 2026-11-29, when the sweep named it as a file nothing
but archived records mention. `bun measure/checkout-sweep.mjs` answers which tracked files nothing in the repository
names - per file its size, the kind the sweep inferred, and the reason no name was found - reads bounded, never walks
a directory it was not given, and deletes nothing: a candidate is removed by the row that judges it, and a file the
sweep cannot see because its path is built rather than named is kept with that reason said.

