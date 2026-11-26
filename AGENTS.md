# pi-workbench - agent rules

## What this repository is

The workbench extension for pi processes: the doors that read a project's own planning (OpenSpec), the guards
over a run's written work, the machine's measures, and the skills that carry the pipeline. It answers without
any bridge of a particular project, so it names no project's daemon, socket or bridge in its sources.

## Shape of the code

- `units/workbench/index.ts` is the pi glue; `units/workbench/openspec-core.js` is the pure table behind it
  (no filesystem, no child process) and is tested on its own.
- The package is `"type": "module"`. The pure module therefore exports an ES default (plus the one name its
  measure imports directly), and every importer uses `import`. A CommonJS `require` of it answers
  `core.countRows is not a function`, and 94 tests die on the shape of the import instead of on behaviour
  (measured 2026-11-26).
- `bun test --timeout 30000` is the suite; `bun run typecheck` (typescript + @types/node as devDependencies)
  checks the glue. A tsconfig that no dependency can run is a promise not kept (measured 2026-11-26: the
  first `tsc` run in this repository printed only npx's "not the tsc command you are looking for").

## A store is a repository, and a call may name one

Each OpenSpec root this machine keeps registers itself as a store (`openspec store register <path>`). A door
call that names one - `openspec_query { action: "changes", args: { store: "pi-workbench" } }` - reads that
repository: the flag rides the CLI line and the files the door reads come from the store's own root. A store
id the machine does not register is refused with the ids it does know, never answered from the session's own
directory (that fallback was the bug: the argument passed the argument check and was dropped, so a call
naming pi-workbench came back with another repository's changes).
