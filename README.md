# pi-workbench

The workbench extension for pi sessions: the doors a run uses over its own planning (OpenSpec queries, rows, changes,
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

This repository is its own OpenSpec root: `openspec/` holds the specs and the changes, and the work of these doors
is filed here rather than in the repository of the bridge they once sat beside.