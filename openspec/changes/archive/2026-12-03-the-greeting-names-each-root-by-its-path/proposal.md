# The greeting names each root by its path

## Why

A session that starts above several repositories is handed their OpenSpec roots by directory name only, so a run that must type `store: "<id>"` into every writing call cannot tell which checkout each name is — and the code it reads often stands in a child of the session's own directory, not in it. Measured in this machine's own record of one verification run (`2026-12-03T03-15-10-165Z_01a239e6-16d5-73ce-a5fd-9274b2a26b66.jsonl`, read 2026-12-03T03:32Z): the greeting the harness wrote named `pi-workbench` and `pibot` and said the session stands in neither, and the paths of those two roots arrived only through a later `openspec_project { action: "stores" }` call (2.6 s wall, 03:31Z). The same record holds 6 answers reading "No such file or directory" and 9 reading "nothing read", and `bun units/self-review/review.mjs --since=2026-12-03 --store=pi-workbench --store=pibot` (4 records, 637 script calls, run 2026-12-03T03:31Z) counts "a path that is not there" 12 times as a reading beside the failure families.

## What Changes

- The start-of-run greeting names every reachable OpenSpec root by its full path beside the id a run types in `store:`, not by the directory name alone.
- The greeting says which of those roots contains the session's own directory, or states plainly that the directory lies above all of them and names where each root lives.
- The above-roots report a call gets when its directory holds no `openspec/` while its children do carries the same paths, so a run that has to name a store does not spend a second call learning what the first one already said.
- The cap of twenty named roots, the sorted order and the character budget of the answer stand unchanged; the paths are added inside them.

## Capabilities

### New Capabilities

None. The behaviour belongs to the capability this store already holds for reporting roots to a session.

### Modified Capabilities

- `openspec-subproject-roots` — "The roots a session can write in are reported to it" and "A directory above several OpenSpec roots names the roots it holds" both name a root by the name of the directory holding it; they change to name it by path together with the store id the run passes.

## Impact

- `units/workbench/openspec-core.js` — the greeting line that writes "This session stands above N OpenSpec roots and in none of them" (line 1864 as read 2026-12-03).
- `units/workbench/index.ts` — the report of roots standing one level below a directory (lines 689-734 as read 2026-12-03).
- A test beside the existing topic tests in `units/workbench/` that fails while a greeting names a root by directory name only.
- The installed copy at `~/.pi/agent/packages/pi-workbench/units/workbench/` moves with the installer; `agent_files` reports both sides as `same` (26 installed extension files, 0 differing) as read 2026-12-03T03:34Z.
- No checklist rows and no spec delta are written by the analysis that opened this change: the delta, the checklist and the `propose` approval are the reader's word.
