# Proposal

## Why

Measured 2026-12-05 in a live session: `find_tool({ query: "write a standing rule into a rules text" })` answered
write, edit, grep and the skill session-harness-outcomes - `agent_rules` was named nowhere, not even among the
candidates it passed over; and `find_tool({ query: "agent_rules" })` answered only `agent_files`. The reader's
word of 2026-12-05 sets the bound: the tool the rules and skills already mention must be reachable through the
finding search, and through search every tool of the machine must be reachable.

Two causes, both read in `units/workbench/index.ts`:

1. No `TOOL_CATALOG` group carries `agent_rules`. The finding ranking scores only tools a catalog group carries
   (the group `work` words against the question's words, `findingAnswerOf`, index.ts ~4515), so a tool in no
   group can never be reached by the work it answers - not even by its own name, because the name bonus is read
   inside the group loop only.
2. The exact-name bonus is dead for every tool whose name carries a separator: query words are cut with
   `/[^a-z0-9]+/`, so the query "agent_rules" becomes the words "agent" and "rules", and
   `w === name.toLowerCase()` can never hold for "agent_rules". The same holds for `openspec_*`, `agent_files`
   and every other tool the plain names carry.

Measured coverage of this process's reported tools against `TOOL_CATALOG` (2026-12-05, read off the group list
and `find_tool action=surface`): 43 of 48 reported names are carried by a group; five are not - `agent_rules`,
`prompt_surface`, `codemode`, `tool_search`, `powershell`.

The mention half of the ask was measured before this proposal and needs no change:
`skills/place-the-instruction/SKILL.md` line 76 and `skills/session-harness-outcomes/SKILL.md` line 53 already
name `agent_rules` with its call shape, in the checkout and in the installed copy (diff -rq of the two skills
trees: no difference). The reader's answer of 2026-12-05 turns that measurement into the ask itself: since the
mention stands, the search must answer it.

## What Changes

- The finding ranking answers a question that names a tool by its whole name, separators included: the
  exact-name reading folds the separators of both sides, and it is read against every tool the process reports,
  not only against the tools a catalog group carries.
- `agent_rules` joins `TOOL_CATALOG` as a group of its own: the work is writing one standing rule into a rules
  text, so the work words reach it as they reach every carried tool.
- A check fails on a tool the process reports that a whole-name question does not reach, so "every tool is
  reachable through search" is guarded and not promised in prose.

## Capabilities

### New Capabilities

None. The work belongs to the discovery surface the machine already holds.

### Modified Capabilities

- `tool-surface-discovery`: the finding answer reaches a tool the process reports by its own whole name, and the
  work of writing a standing rule reaches the rules tool through the catalog group the finding answer ranks from.

## Impact

- `units/workbench/index.ts`: the exact-name reading inside `findingAnswerOf` (folded separators, read over the
  reported set); one `TOOL_CATALOG` group for `agent_rules`.
- Guards: a red-first test states that a whole-name query reaches the tool whose name carries separators, run
  against the code that answers only `agent_files` today; `catalog-names-its-tools.test.mjs` keeps reading the
  composed catalog (the new group's line names the arguments the declaration carries).
- The mode notice composes from the catalog: the tail line loses `agent_rules`.
- The installed copy is re-installed and read back, so the next session of this machine searches the fixed
  ranking; the running session keeps the ranking it loaded.
