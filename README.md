# pi-workbench

[![npm version](https://img.shields.io/npm/v/@brom95/pi-workbench.svg)](https://www.npmjs.com/package/@brom95/pi-workbench)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A long pi session forgets. Rules drift mid-run, facts decided earlier drop out of what the run reads, and the
standing context is left to the model's attention - the part that loses the middle of a long prompt first. This
package is an overlay over [pi](https://github.com/earendil-works/pi) that makes the standing context something
the machine manages, without modifying pi itself. It is an overlay, not a replacement: not a fork of pi, not a
harness of its own, not a bridge, not a persona, and not a sandbox. It installs into a pi you already run and
changes what the session does inside it.

The core is two pieces: **the rules stand as a catalogue of situations, and the skills carry the procedures.**
A rule line names one situation the run meets and the one entry skill that carries it, by the full path of the
file the run opens. The procedures live in the skill bodies and move through a change; the rules text holds no
procedure and never grows one. The rules are watched on disk - hot reload: an edit reaches the running session
through the payload patch without a restart, the block is carried through compaction and re-sent on events - and
the skill graph stays a tree the catalogue routes: only the route lines reach the system prompt, and a body is
opened on demand, so the prompt does not grow with the catalogue. Pi ships the primitives - codemode, skills,
extensions - and defers, on purpose, the standing of behaviour across a long session; this package is what fills
that deferral.

We store procedures, not memory: a run needs no memory if it knows how to act. The facts live in artifacts - the
openspec notes, the journal, the rules texts, the commits - and the skills and rules carry the procedure to find
them. The standing conventions live in `AGENTS.md` at the root of a checkout: a run references them and reads
them, and the replaced prompt injects none of them.

On the core sit the working layers: the OpenSpec planning pipeline whose open change holds the run until its
archive, guards over written work, background steps, the thought watch and the journal. They are layers, not the
core: the package loads without an OpenSpec root and the standing context still stands.

## What you get

The core stands first: the skill graph and the rules lifecycle manage the standing context. The tool surface
carries them, and the guards, the mode and the journal are the working layers on top.

- **The skill graph.** The skills stand as files the run opens by path, and the machine rules catalogue routes
  them - one situation carries one entry skill, and the skills beside an entry skill are reached through the body
  that names them:

  | Skill | What it carries |
  | --- | --- |
  | `working-with-code` | the entry router for code work - the order a run walks before it writes, what it must not cut for brevity, and the table that names which skill to open for which situation |
  | `openspec-entry` | the OpenSpec stages - explore, propose, apply, sync, archive - routed to the native stage skills `openspec update` generates |
  | `long-steps-go-to-the-background` | a step that outlives one turn runs as a background session of its own, read when it lands, never polled |
  | `review-agent-tools` | the review and writing standards a tool this repository adds to the agent's own session stands on |
  | `review-a-change` | a change judged before it merges across correctness, readability, architecture, security and performance |
  | `test-driven` | test-first work with lean tests - behavior through the public interface, one behavior per test, real code not mocks |
  | `research-and-analysis` | the investigation order - hypotheses before the search, sources read whole, confidence from evidence, named stops |
  | `place-the-instruction` | where a standing sentence belongs - a skill body, the machine rules text, the reader's own text |
  | `build-the-skill-graph` | the procedure for building and growing the machine's skill graph |

  Only the route lines reach the system prompt, and a skill body is opened on demand, so the prompt does not grow
  with the catalogue.
- **The rules lifecycle and the replaced prompt.** The machine reads two rules texts at the agent home - the
  reader's own `RULES.md` and the machine's `MACHINE_RULES.md` - and replaces the whole system prompt with a
  composed text that carries those rules and the codemode and tool-finding descriptions, and nothing else the
  harness would contribute. One live text is compiled to one file, carried through compaction and re-sent on
  events, and watched on disk - hot reload: an edit reaches the running session through the payload patch
  without a restart, a line an install no longer ships is retired by name, and a line that names a skill without the file a run opens is refused before
  anything is written. The reader's own rules text is never written by the installer.
- **The tool surface a run works through.** One OpenSpec tool - `openspec` - whose `action` carries every read
  (changes, rows, status, linked, spec, validate, doctor), every write (artifact, row, requirement), the work
  record (close, next, state, ready, note, block, unblock, goal, approve), the change lifecycle (new, archive) and
  the install and root questions (installed, update, stores, templates, init); `agent_files` and `agent_rules`
  over the machine's own installed surface, `agent_rules` being the one channel through which a run writes a rule
  at the reader's word; `python` for an inline call; `find_tool` as the finding door for a tool the session was
  not shown; and the background tools `bg_start`, `bg_status`, `bg_take`, `bg_stop` for a step that outlives
  one turn.
- **The guards over written work.** A rule text refused at the wrong home, an artifact collapse caught at the
  write, whole-file edit calls, and the route a skill's body names held to the file it names.
- **The mode and the thought watch.** The machine runs in `codemode-only` by default - the script door and the
  finding tools stand for the run, and the plain tool surface does not - and the harness's mode decides which
  surface a session receives. Over the generated thought a loop guard stands: a block that repeats one unit
  exactly, a thought that re-emits a phrase from a configured list past its repeat bound, or a thought that
  declares its own stall is cut and the run is told, so a stall that never converges is stopped before it spends
  the turn.
- **The journal and the standing measures.** Acts stand in a file, and the measures read the machine's own records.

## A session under the workbench

Nothing is typed to start it: a new pi process loads the package and the session stands differently.

- The run is greeted with the composed text - the reader's rules, the machine's catalogue, and the script-door
  description - and works through the script door: the plain tool surface does not stand for it.
- A rule routes the run: code work opens `working-with-code`, a step that outlives one turn goes to the
  background skill, and any research opens `research-and-analysis` before its first read or search.
- OpenSpec work moves as a change through the actions of the one `openspec` tool:

```text
openspec { action: "changes" }                                    # every open change, its rows and its goal
openspec { action: "ready", change: "my-change" }                 # the rows nobody can close yet
openspec { action: "close", change: "my-change", row: "2.1",
          evidence: "bun test: 747 pass, 0 fail" }                # a row closed on measured evidence
```

- An open change is the goal that carries the run: a run that ends with open rows under an active goal is told
  the work is not finished, and only the archive clears it.
- `/workbench_init` answers what the stand-up is missing - the three settings, the route lines, and the skill
  files those lines name.

## How it sits beside similar packages

The ecosystem carries parts of what this package carries (a reading of December 2026):

| Project | What it carries |
| --- | --- |
| [superpowers](https://github.com/obra/superpowers) | a full development methodology over composable skills, auto-triggered by a bootstrap instruction - installs on about fifteen harnesses, pi included |
| [gentle-pi](https://github.com/bab321-AI/gentle-pi) | a senior-architect persona layer over pi: OpenSpec phase chains, subagent orchestration, strict TDD evidence and review guardrails |
| [pi-setup](https://github.com/TopengDev/pi-setup) | a copied configuration rig - skills, rules, extensions and templates stood up on one machine |
| [Spec Kit](https://github.com/github/spec-kit) | the planning process itself - constitution, spec, plan, tasks - across coding agents |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | the spec-driven CLI and skills that this package's `openspec` tool wraps |

No single package found in this reading carries the core this one stands as: the catalogue that routes, the
replaced prompt composed of the reader's and the machine's own rules and watched on disk, and the skill tree the
catalogue routes with its bodies opened on demand. The working layers come with it - the pipeline whose open
change holds the run until its archive, the guards over written work, the thought watch and the journal.

## Requirements

- A build of pi that loads package-declared extensions.
- `bun` for the tests and the standing measures; Node.js for the installer's settings script.
- OpenSpec is not required for the extension to load: where a repository holds no OpenSpec root, the `openspec`
  tool answers that there is no root here and names the paths it checked, and creates nothing.

## Install

Quick start - the full stand-up in one line:

```bash
git clone https://github.com/Brom95/workbench && cd workbench && ./install-extension.sh
```

The installer copies the shipped bytes into `<agent home>/packages/pi-workbench` - the manifest, the unit's
sources and the skills the manifest declares - declares the installed package to the harness, retires a
declaration that still resolves to a checkout, ensures the catalogue rule lines in `MACHINE_RULES.md`, and
ensures the three settings the script door stands on (`install-settings.mjs`, reported by the same run). Add
`--check` to answer installed / differs / missing and write nothing. An install over an edited copy is refused
without `--force`.

Light installs load the extension and the skills, and nothing else:

| Method | Command |
| --- | --- |
| from GitHub | `pi install git:github.com/Brom95/workbench` |
| from a local clone | `pi install ./workbench` |
| from npm | `pi install npm:@brom95/pi-workbench` |
| project-local | `pi install -l <source>` |

A light install does not write the rules catalogue and does not touch settings: without the catalogue lines the
entry skills stand unopened, because a rule - not the model's choice - is what sends the run to them. Complete one
by adding the lines of `rules/skill-and-tool-rules.md` to `~/.pi/agent/MACHINE_RULES.md` and the three settings
below to `~/.pi/agent/settings.json` - or run the installer from a clone. Pi does not run package lifecycle
scripts on install, so no install hook can carry the stand-up in its place.

Check a stand-up in the session with `/workbench_init`: it answers against the rules catalogue itself - the three
settings, the route lines the machine rules text carries, and the skill files those lines name.

A new pi process is what loads a package. `pi config` narrows which of its extensions and skills a machine loads.

## Settings

The full stand-up ensures three settings in `~/.pi/agent/settings.json`, and `/workbench_init` checks them:

| Setting | Value |
| --- | --- |
| `defaultTools` | `["+codemode", "+grep", "+find", "+ls"]` |
| `codemode.mode` | `"only"` |
| `codemode.inlineBudget` | `0` |

These are the settings the script door stands on. The extension reads the machine it is loaded into and names no
repository of its own: the agent home resolves from the machine - `PI_AGENT_HOME` when the operator sets it,
otherwise `.pi/agent` under the current user's home directory - and a reading that cannot resolve it refuses,
naming the path it looked for and what stood there.

## Layout and development

```text
units/workbench/index.ts          the extension pi loads (the manifest names it; nothing else loads twice)
units/workbench/*.js              the verb tables and support the entry point imports
units/workbench/*.test.mjs        the suite
skills/                           the pipeline skills the package carries
rules/                            the catalogue the installer writes, and the lines it retires
openspec/                         this repository's own OpenSpec root
install-extension.sh              the full stand-up
install-settings.mjs              the three settings the script door stands on
```

Two commands run the tree's own gates:

```bash
bun test --timeout 30000 --path-ignore-patterns 'scratch/**'   # the suite
bun run typecheck                                               # tsc over the tree
```

## License and changelog

MIT - the package carries `"license": "MIT"` and the repository carries the matching `LICENSE`. The versions
stand in `CHANGELOG.md`; the package publishes to npm as `@brom95/pi-workbench` and the pi package catalog lists
it at [pi.dev/packages/@brom95/pi-workbench](https://pi.dev/packages/@brom95/pi-workbench).

What the package does not carry: no bridge, no project, no personal paths, and no rules text - the standing rules
the extension composes are shipped in the extension, and a machine's own rules file stays the operator's file.
