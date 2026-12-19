# pi-workbench

[![npm version](https://img.shields.io/npm/v/@brom95/pi-workbench.svg)](https://www.npmjs.com/package/@brom95/pi-workbench)
[![license: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

An overlay over [pi](https://github.com/earendil-works/pi) that makes the standing context something the machine
manages. It is an overlay, not a replacement: not a fork of pi, not a harness of its own, not a bridge, not a
persona, and not a sandbox. It installs into a pi you already run and changes what the session does inside it.

## Why do I need this?

A long pi session forgets. Rules drift mid-run, facts decided earlier drop out of what the run reads, and the
standing context is left to the model's attention - the part that loses the middle of a long prompt first.

The package manages what attention loses:

- The rules are watched on disk - hot reload: an edit reaches the running session through the payload patch
  without a restart, the block is carried through compaction and re-sent on events.
- The skill tree routes by rule lines: only the route lines reach the system prompt, and a body is opened on
  demand, so the prompt does not grow with the catalogue.
- We store procedures, not memory: a run needs no memory if it knows how to act. The facts live in artifacts -
  the openspec notes, the journal, the rules texts, the commits - and the skills and rules carry the procedure to
  find them.
- Minimalism and self-sufficiency: one core and the layers on it - no external memory service, no model routing,
  no subagent fleet, no persona, no fork of pi.

On the core sit the working layers: the OpenSpec planning pipeline whose open change holds the run until its
archive, guards over written work, background steps, the thought watch and the journal. They are layers, not the
core: the package loads without an OpenSpec root and the standing context still stands.

The thought watch carries three scans over the model's own generation: the tail (exact repetition), the chain (low
entropy of short runs) and the signature scan over circling thoughts - a sliding window of sentence signatures
measuring each sentence against the window before it, the degeneration signal of arXiv:1904.09751. Every cut lands
in the journal.

## How the rules stand

Two texts at the agent home - the reader's own `RULES.md` and the machine's `MACHINE_RULES.md` - and a replaced
system prompt that carries them and nothing else the harness would contribute. The machine text is a catalogue of
the situations a run meets: one line names one situation and the one entry skill that carries it, by the full path
of the file the run opens. The built-in rules carry five situations - writing code, a step that outlives one turn,
a tool review, the placement of an instruction, and any research. A rule moves through `agent_rules` at the
reader's word, and the text is watched on disk: an edit reaches the running session without a restart.

The two texts, the catalogue shape, the five built-in rules and the lifecycle: [docs/rules.md](docs/rules.md).

## How the skill tree stands

One situation carries one entry skill; the skills under an entry skill are reached through the body that names
them, by the full path of its file. The shipped skills: `working-with-code` (the code router), `openspec-entry`
(the planning stages), `long-steps-go-to-the-background`, `review-agent-tools`, `review-a-change`, `test-driven`,
`research-and-analysis`, `place-the-instruction` and `build-the-skill-graph` (growing the graph itself). A body
over the bound splits into children; the graph is built and grown through `build-the-skill-graph`.

The full table and the shape of the tree: [docs/skills.md](docs/skills.md).

## The tools a run works through

The script door `codemode` and the persistent repl runtimes it rides live in the companion package `pi-stategate`,
which stands with this one or alone. Here `find_tool` is the finding door for a tool the session was not shown; one
`openspec` tool carries every read, write and lifecycle call of the planning pipeline; `agent_files` and
`agent_rules` stand over the machine's own installed surface; `python` is an inline call; and `bg_start`,
`bg_status`, `bg_take`, `bg_stop` carry a step that outlives one turn.

The whole surface: [docs/tools.md](docs/tools.md).

## How do I install it?

Quick start - the full stand-up in one line:

```bash
git clone https://github.com/Brom95/workbench && cd workbench && ./install-extension.sh
```

The installer copies the shipped bytes into `<agent home>/packages/pi-workbench`, declares the installed package
to the harness, ensures the catalogue rule lines in `MACHINE_RULES.md`, and ensures the `defaultTools` setting that
names the tools the session enables. The script door's own settings stand in `pi-stategate`. Add `--check` to answer
installed / differs / missing and write nothing. An install over an edited copy is refused without `--force`.

Light installs load the extension and the skills, and nothing else:

| Method | Command |
| --- | --- |
| from GitHub | `pi install git:github.com/Brom95/workbench` |
| from a local clone | `pi install ./workbench` |
| from npm | `pi install npm:@brom95/pi-workbench` |
| project-local | `pi install -l <source>` |

A light install does not write the rules catalogue and does not touch settings: without the catalogue lines the
entry skills stand unopened, because a rule - not the model's choice - is what sends the run to them. Complete one
by adding the lines of `rules/skill-and-tool-rules.md` to `~/.pi/agent/MACHINE_RULES.md` and the `defaultTools`
setting below to `~/.pi/agent/settings.json` - or run the installer from a clone.

| Setting | Value |
| --- | --- |
| `defaultTools` | `["+codemode", "+grep", "+find", "+ls"]` |

The script door's own settings - `codemode.mode` and `codemode.inlineBudget` - live in the `pi-stategate` package,
whose installer keeps them in step with the door.

`/workbench_init` in the session answers what the stand-up is missing - the `defaultTools` setting, the route
lines, and the skill files those lines name. A new pi process is what loads a package; `pi config` narrows which of its
extensions and skills a machine loads.

Requirements: a build of pi that loads package-declared extensions; `bun` for the tests and the standing measures;
Node.js for the installer's settings script. OpenSpec is not required: where a repository holds no OpenSpec root
the `openspec` tool answers that there is no root here and creates nothing.

## Where the rest stands

- [docs/session.md](docs/session.md) - a session under the workbench, step by step.
- [docs/development.md](docs/development.md) - the layout of the tree and its gates.

MIT - the package carries `"license": "MIT"` and the repository carries the matching `LICENSE`. The versions stand
in `CHANGELOG.md`; the package publishes to npm as `@brom95/pi-workbench` and the pi package catalog lists it at
[pi.dev/packages/@brom95/pi-workbench](https://pi.dev/packages/@brom95/pi-workbench).

What the package does not carry: no bridge, no project, no personal paths, and no rules text - the standing rules
the extension composes are shipped in the extension, and a machine's own rules file stays the operator's file.
