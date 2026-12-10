# pi-workbench

An overlay over pi that changes how the agent works inside it. It does not modify pi: the package installs into any
pi installation through pi's own package surfaces - a manifest-declared extension and a directory of skills. What
changes is the behaviour of the session that loads it.

The approach the package carries: **the rules stand as a catalogue of situations, and the skills carry the
procedures.** A rule line names one situation the run meets and the one entry skill that carries it, by the full
path of the file the run opens. The procedures live in the skill bodies and move through a change; the rules text
holds no procedure and never grows one. Pi ships the primitives - codemode, skills, extensions - and defers, on
purpose, the methodology, the standing of behaviour across a long session, background steps, and self-measurement.
This package is what fills that deferral.

## What you get

- **The tool surface a run works through.** One OpenSpec tool - `openspec` - whose `action` carries every read
  (changes, rows, status, linked, spec, validate, doctor), every write (artifact, row, requirement) and the work
  record (close, next, state, ready, note, block, unblock, goal, approve); `agent_files` and `agent_rules` over the
  machine's own installed surface, `agent_rules` being the one channel through which a run writes a rule at the
  reader's word; `python` for an inline call; `find_tool` as the finding door for a tool the session was not shown;
  and the background tools `bg_start`, `bg_status`, `bg_take`, `bg_stop` for a step that outlives one turn.
- **The pipeline skills.** `working-with-code` is the entry router - the order a run walks before it writes, what
  it must not cut for brevity, and the table that names which skill to open for which situation. Beside it: the
  openspec stage skills, `long-steps-go-to-the-background` (a step that outlives one turn runs as a background
  session of its own, read when it lands, never polled), `review-agent-tools` and `place-the-instruction`. The
  skills stand as a tree: only the route lines reach the system prompt, and a skill body is opened on demand, so
  the prompt does not grow with the catalogue. The OpenSpec work itself moves through the stages
  `openspec-entry` routes - explore, propose, apply, sync, archive - each stage opening its native skill and the
  `openspec` action that carries it.
- **The rules lifecycle and the replaced prompt.** The machine reads two rules texts at the agent home - the
  reader's own `RULES.md` and the machine's `MACHINE_RULES.md` - and replaces the whole system prompt with a
  composed text that carries those rules and the codemode and tool-finding descriptions, and nothing else the
  harness would contribute. One live text is compiled to one file, carried through compaction and re-sent on
  events, and watched on disk: an edit reaches the running session through the payload patch, a line an install no
  longer ships is retired by name, and a line that names a skill without the file a run opens is refused before
  anything is written. The reader's own rules text is never written by the installer.
- **The guards over written work.** A rule text refused at the wrong home, an artifact collapse caught at the
  write, whole-file edit calls, and the route a skill's body names held to the file it names.
- **The mode and the thought watch.** The machine runs in `codemode-only` by default - the script door and the
  finding tools stand for the run, and the plain tool surface does not - and the harness's mode decides which
  surface a session receives. Over the generated thought a loop guard stands: a block that repeats one unit
  exactly, or re-emits one short intent phrase past a repeat bound, is cut and the run is told, so a stall that
  never converges is stopped before it spends the turn.
- **The journal and the standing measures.** Acts stand in a file, and the measures read the machine's own records.

## Install

Quick start - the full stand-up in one line:

```bash
git clone https://github.com/Brom95/workbench && cd workbench && ./install-extension.sh
```

Full install - the one that stands the whole machine up (package, declaration, rules catalogue, settings):

```bash
git clone https://github.com/Brom95/workbench && cd workbench
./install-extension.sh            # add --check to answer without writing
```

The installer copies the shipped bytes into `<agent home>/packages/pi-workbench` - the manifest, the unit's
sources and the skills the manifest declares - declares the installed package to the harness, retires a declaration
that still resolves to a checkout, ensures the catalogue rule lines in `MACHINE_RULES.md`, and ensures the three
settings the script door stands on (`install-settings.mjs`, reported by the same run). An install over an edited
copy is refused without `--force`.

Light install - loads the extension and the skills, and nothing else:

```bash
pi install git:github.com/Brom95/workbench    # or: pi install ./workbench
pi install npm:@brom95/pi-workbench           # the npm package, once published
```

A light install does not write the rules catalogue and does not touch settings: without the catalogue lines the
entry skills stand unopened, because a rule - not the model's choice - is what sends the run to them. Add the lines
of `rules/skill-and-tool-rules.md` to `~/.pi/agent/MACHINE_RULES.md` by hand, or run the installer above for the
full stand-up.

A new pi process is what loads a package. `pi config` narrows which of its extensions and skills a machine loads.

### Install methods

| Method | Command | What it stands up |
|---|---|---|
| Full stand-up (clone) | `git clone https://github.com/Brom95/workbench && cd workbench && ./install-extension.sh` | package, declaration, rules catalogue, settings |
| Light via git | `pi install git:github.com/Brom95/workbench` | extension + skills |
| Light via a local clone | `pi install ./workbench` | extension + skills |
| Light via npm | `pi install npm:@brom95/pi-workbench` | extension + skills |
| Project-local | `pi install -l <source>` | extension + skills, in the project's `.pi/settings.json` |

The full stand-up is the only one that writes the rules catalogue and the settings; every light method loads the
extension and the skills and nothing else, so the entry skills stand unopened until `/workbench_init` reports what
is missing and the reader adds the lines of `rules/skill-and-tool-rules.md` and the three settings by hand, or runs
the installer from a clone.

### Checking an npm light install

`pi install npm:@brom95/pi-workbench` loads the extension and the skills, but it does not write the rules
catalogue or the settings, and pi does not run package lifecycle scripts on install (docs/quickstart.md: "Pi does
not require dependency lifecycle scripts for a normal npm installation") - so a postinstall hook cannot carry the
stand-up either. A light install leaves the entry skills unopened. Run `/workbench_init` in the session to check
the stand-up - the three settings, the rules catalogue in `MACHINE_RULES.md`, the entry skills - and see what is
missing. To complete it, add the lines of `rules/skill-and-tool-rules.md` to `~/.pi/agent/MACHINE_RULES.md` and the
three settings (`defaultTools`, `codemode.mode`, `codemode.inlineBudget`) to `~/.pi/agent/settings.json`, or run
the installer from a clone for the full stand-up.

## What it needs

A build of pi that loads package-declared extensions, and `bun` for the tests and the standing measures. OpenSpec
is not required for the extension to load: where a repository holds no OpenSpec root, `openspec_read` answers that
there is no root here and names the paths it checked, and creates nothing.

## Layout

```text
units/workbench/index.ts          the extension pi loads (the manifest names it; nothing else loads twice)
units/workbench/*.js              the verb tables and support the entry point imports
units/workbench/*.test.mjs        the suite, run with: bun test --timeout 30000
units/gates/                     the development-only arms; the manifest does not declare them
skills/                           the pipeline skills the package carries
rules/                            the catalogue the installer writes, and the lines it retires
openspec/                         this repository's own OpenSpec root
install-extension.sh              the full stand-up
install-settings.mjs              the three settings the script door stands on
```

## Running it on another machine

The extension is written for any project and any build of pi: it names no repository of its own, needs no bridge,
and reads the machine it is loaded into. Every reading of a session record resolves the agent home from the machine
- `PI_AGENT_HOME` when the operator sets it, otherwise `.pi/agent` under the current user's home directory - and
refuses naming the path it looked for and what stood there.

## What a publication does not promise

No bridge, no project, no personal paths, and no rules text: the standing rules the extension composes are shipped
in the extension, and a machine's own rules file stays the operator's file. The package carries `"license": "MIT"`
and the repository carries the matching `LICENSE`.
