# pi-workbench

The workbench extension for pi sessions: the tools a run uses over its own planning (OpenSpec queries, rows, changes,
the project root and the OpenSpec install), the guards over a run's written work, the reading of the machine's own
installed surface, the standing measures, and the pipeline skills. Nothing here knows about any particular project's
bridge: it installs into any pi installation.

## Install

```bash
pi install /path/to/pi-workbench      # or pi install git:<remote>
pi list                               # names pi-workbench
```

A new pi process is what loads it. `pi config` narrows which of its extensions and skills a machine loads.

## Layout

```text
units/workbench/index.ts          the extension pi loads
units/workbench/openspec-core.js  the verb table it imports
units/workbench/unit-support-core.js
units/workbench/*.test.mjs        the suite, run with: bun test --timeout 30000
skills/                           the pipeline skills the package carries
measure/                          the standing measures over the machine and this repository's own work files
```

The unit lives under `units/`, not `extensions/`: a package carries both a manifest and conventional directories,
and a path only the manifest knows is what keeps one file from being found twice.

## Work

This repository is its own OpenSpec root: `openspec/` holds the specs and the changes, and the work of these tools
is filed here rather than in the repository of the bridge they once sat beside.

## Running it on another machine

The extension is written for any project and any build of pi: it names no repository of its own, needs no bridge,
and reads the machine it is loaded into.

- **What it needs.** A build of pi that loads package-declared extensions, and `bun` for the tests and the
  standing measures. OpenSpec is not required for the extension to load: where a repository holds no OpenSpec
  root, `openspec_read` answers that there is no root here and names the paths it checked, and creates nothing.
- **Where a reading of runs looks.** Every reading of a session record resolves the agent home from the machine -
  `PI_AGENT_HOME` when the operator sets it, otherwise `.pi/agent` under the current user's home directory - and
  refuses naming the path it looked for and what stood there. Measured 2026-11-29: six of these readings carried
  one person's home directory in their source, and the sweep over `measure/` now reports none
  (`bun test measure/agent-home-reading.test.mjs`).
- **What a publication does not promise.** No bridge, no project, no personal paths, and no rules text: the
  standing rules the extension composes are shipped in the extension, and a machine's own rules file stays the
  operator's file. The package carries `"license": "MIT"` and the repository carries the matching `LICENSE`.