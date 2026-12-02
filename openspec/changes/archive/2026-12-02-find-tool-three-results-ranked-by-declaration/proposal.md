# Proposal

## Why

The finding answer names one tool, and it names the wrong one often. Measured over 24 asks taken from the queries
runs of this machine actually wrote into scripts (`python3` pass over `~/.pi/agent/sessions`: 138 records,
2026-10-16 to 2026-12-02, 32 `find_tool` queries; 24 distinct asks replayed through this checkout's own
`findingAnswerOf` with bun): the answer names the tool that answers the ask in **4 of 24**, and in 2 more it answers
correctly by saying that nothing fits and naming `bash`. The reader's word of 2026-12-03 is the shape of the fix:
the finding answer is to give **up to three** results.

## What Changes

- `find_tool` action `find` answers **up to three** candidates instead of one: each with its name, its argument
  names, its action words and the description its own declaration carries, and the answer names what it passed over.
  - **BREAKING** for the requirement "The finding answer names one tool or names bash" in `tool-surface-discovery`:
  the answer stops being a single tool plus the one alternative, and becomes a list capped at three.
- The ranking itself is untouched: candidates are still ranked by how many of the query's words meet what the
  catalog group says the work is (`units/workbench/index.ts:4034-4076`). The reader was shown the alternative -
  ranking each tool against its own name, argument names and description, measured at 10 of 24 top-1 and 13 of 24
  inside the top three on the same 24 asks - and chose the depth change alone.
- The no-fit case keeps its shape: when nothing meets the work, the answer still says that no tool fits and names
  `bash`. The two guards the tests already hold ("play a beep sound through the speakers", "list files in a
  directory") stay.
- The answer's text stays bounded. Today one answer measures 1047 characters on average over the 24 asks and 2721
  at worst; three candidates carrying whole declarations measure 1354 on average and 5293 at worst, so the answer
  drops a candidate rather than crossing the bound, and says which one it dropped.
- `find_tool`'s own description and prompt snippet, and the standing machine rules line that names the finding
  route, say "up to three" instead of "exactly one". The machine rules line reaches every session on this machine
  through `~/.pi/agent/MACHINE_RULES.md`.

## Capabilities

### New Capabilities

None.

## Modified Capabilities

- `tool-surface-discovery` - "The finding answer names one tool or names bash" is re-cut as an answer naming up to
  three ranked candidates, each with its own declaration, or `bash` when none fits; "The standing text names the
  finding route, cheap first" carries the re-cut line; "One door answers the finding work and the tool surface"
  names the same shortlist for the call that names no action word.
- `machine-script-execution` - "A tool name the process does not report is answered with the finding result"
  stops naming one tool: the answer carried beside a name that is not there names the same up-to-three shortlist.

## Impact

- `units/workbench/index.ts`: the `find_tool` declaration (description, prompt snippet) and `findingAnswerOf` (the
  answer shape and its bound). `TOOL_CATALOG` and its scoring stay as they are.
- `units/workbench/declaration-carrier.js` and `rules/skill-and-tool-rules.md`: the standing line is what fills the
  composed description of `codemode`, so its wording moves with the answer.
- Tests holding the present wording: `finding-answer-names-one-tool.test.mjs` (its title and its assertions name one
  tool and the one passed over), `catalog-names-its-tools.test.mjs`, `standing-routes-composed.test.mjs`,
  `prompt-is-ours.test.mjs`, `code-rules-stand-in-one-route.test.mjs`.
- Left open by the reader's word, named here so a later change can pick them up rather than rediscover them: the
  ranking over declarations; the 5 of 39 reported tools that stand in no catalog group (`read`, `bash`, `edit`,
  `write`, `codemode`); the shapes and descriptions the tool inventory already carries being dropped when foreign
  tools are merged (`index.ts:3292-3300` pushes a bare name, while `index.ts:5143-5160) reports them).
