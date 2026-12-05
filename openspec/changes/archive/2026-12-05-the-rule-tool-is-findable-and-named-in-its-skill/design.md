# Design

## Context

See proposal.md - Why. The ranking stands in `findingAnswerOf` (units/workbench/index.ts): query words are cut
with `/[^a-z0-9]+/`, only tools a `TOOL_CATALOG` group carries are scored, the group's `work` words carry the
score, and the exact-name bonus (`w === name.toLowerCase()`) is read inside the group loop. Measured 2026-12-05:
43 of this process's 48 reported names are carried by a group; `agent_rules`, `prompt_surface`, `codemode`,
`tool_search` and `powershell` are not, and no reported tool is reachable by its own whole name.

## Goals / Non-Goals

- Goal: a question that names a tool by the name the process reports reaches that tool; the work of writing a
  standing rule reaches `agent_rules`; a guard fails on a reported tool no whole-name question reaches.
- Non-goal: a catalog group for every reported tool. The work words of the script door, the withdrawn finding
  call, the prompt surface and the Windows shell are not work this machine's catalog states today, and the mode
  notice prints what the catalog carries - a group added without a measured ask is a line the notice prints for
  nothing (the catalog's own comment: "adding a tool pays for its line in the change that adds it").

## Decisions

1. **The name reading folds separators on both sides and compares word sequences.** A query reaches a tool by
   name when its cut words equal the tool name cut the same way ("agent_rules" -> [agent, rules] equals the name
   parts). Rejected: raw-string comparison before the cut - it answers only the query that happens to be the
   bare name and misses "the agent_rules tool"; rejected: substring or prefix matching - "agent" would reach
   `agent_files` and `agent_rules` alike, and the machine's own naming rule refuses a near name guessed for
   the one asked ("no near name is guessed", the refusal of a missing call's advice).
2. **The name reading stands beside the group loop and reads the whole reported set.** A tool in no group is
   scored by its name alone; a tool a group carries keeps the score it has (group hits plus the name bonus).
   Rejected: keeping the reading inside the group loop - it leaves every uncarged tool unreachable by name,
   which is the defect the reader named.
3. **`agent_rules` joins the catalog as one group: the work is "one standing rule written into a rules
   text".** The replaces field names the route the group takes over: the rules file under the agent home edited
   by hand. The line prints the arguments the declaration carries (`action, file, rule, scope, project`) so
   `catalog-names-its-tools.test.mjs` reads the composition, not a copy. The declaration offers no action enum,
   so no action vocabulary rides the line.
4. **The guard is a test over the reported set, red first.** For every tool the process reports, a question of
   the tool's whole name reaches it in the finding answer's ranking. It fails today on `agent_rules` (and on
   every separator name the reading would miss); the test file stands beside `catalog-names-its-tools.test.mjs`
   and reads the same composed fixture. Rejected: a guard in the catalog check alone - the catalog check reads
   lines the notice prints, not the ranking a question meets.
5. **The installed copy is re-installed and read back in the change.** The fix reaches the next session of this
   machine through the installer's own record (the sha of `index.ts` read back against the checkout); the
   running session keeps the ranking it loaded at its start, and the answer says so.

## Risks / Trade-offs

- [A folded name equals a folded work phrase and reorders a ranking] -> the name bonus is added to the group
  hits as today; no weight changes, and the ranking tests over the basic calls keep their order.
- [The guard's reported set differs between machines (extensions installed or not)] -> the guard reads the set
  the process reports for the test's own fixture, not a machine-wide list; a machine without an extension
  simply never reports its names.

## Migration Plan

Rows land in the checkout, the gate (bun test + tsc) answers over the whole suite, the installer copies
`index.ts` to the agent home and the record's sha is read back. Rollback is the installer's previous record;
no data moves.
