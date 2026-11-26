# pi-workbench - agent rules

## What this repository is

The workbench extension for pi processes: the tools that read a project's own planning (OpenSpec), the guards over a
run's written work, the machine's measures, and the skills that carry the pipeline. It works without any particular
project's bridge, so it names no project's daemon, socket or bridge in its sources.

## Shape of the code

- `units/workbench/index.ts` is the pi glue; `units/workbench/openspec-core.js` is the pure table behind it (no
  filesystem, no child process) and is tested on its own.
- The package is `"type": "module"`. The pure module exports an ES default (plus the one name its measure imports
  directly), and every importer uses `import`. A CommonJS `require` of it answers `core.countRows is not a function`,
  and 94 tests then fail on the shape of the import instead of on behaviour (measured on 2026-11-26).
- `bun test --timeout 30000` is the suite; `bun run typecheck` (typescript and @types/node as devDependencies) checks
  the glue. A tsconfig that no dependency can run is a promise not kept: the first `tsc` run here printed only npx's
  "not the tsc command you are looking for" (2026-11-26).
- Instruction text this repository writes - the standing rules in `MACHINE_RULES_BLOCKS`, the text a run is given at
  its start, and a tool's own description - is plain English: tools are tools, actions are actions, a decision belongs
  to the reader who made it, and a rule states its rule instead of retelling the incident that taught it.
  `units/workbench/standing-voice.test.mjs` fails when vocabulary that invents its own names for those things returns,
  and it reads the repository `AGENTS.md` files the same way.

## A store is a repository, and a call may name one

Each OpenSpec root this machine keeps registers itself as a store (`openspec store register <path>`). A tool call that
names one - `openspec_query { action: "changes", args: { store: "pi-workbench" } }` - reads that repository: the flag
goes on the CLI line and the files the tool reads come from the store's own root. A store id the machine does not
register is refused with the ids it does know, and is never answered from the session's own directory: that fallback
was the bug, where the argument passed the argument check and was dropped, so a call naming pi-workbench answered with
another repository's changes.
