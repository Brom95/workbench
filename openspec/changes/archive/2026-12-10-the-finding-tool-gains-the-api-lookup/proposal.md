# Proposal

## Why

The machine's one finding door, `find_tool`, ranks tools with our own word-overlap ranker and names each with its
arguments and description. It cannot show a tool's whole documentation, look a tool up by name in any spelling, show
a catalog group, or render a call's signature. Pi 1.9.0 ships exactly this discovery: `api()`, `searchCatalog()` and the
BM25 ranker in `@earendil-works/pi-codemode` (MIT). Writing our own module based on pi's logic lets `find_tool`
answer like `api()` without the runtime import, which measured as resolving in the installed directory but failing in
the checkout where the tests run.

## What Changes

- `find_tool` gains api-grade lookup: a tool by name in any spelling with its whole documentation and signature, a
  namespace with its tools' signatures or an index of them, and a search that ranks with BM25 and renders each hit's
  signature.
- The lookup is our own module in the workbench, based on pi's discovery logic, carrying a link to its source and MIT
  attribution where we derive from its code.
- `find_tool` keeps its work-to-tool-and-skill routing, its `surface`/`offer`/`place` actions, and the three-result
  bound the reader named.
- No second tool is registered; `api()` is not exposed to the model as a finding global - `find_tool` carries the
  lookup inside itself.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `tool-surface-discovery`: the finding answer gains api-grade lookup - a tool by name in any spelling with its
  documentation and signature, a namespace, and a BM25 search that renders signatures. The existing whole-name reading
  is upgraded to any-spelling resolution.

## Impact

- `units/workbench/index.ts` - `find_tool` and its ranking.
- An own discovery module under `units/workbench/`, based on pi's `discovery`, `ranking`, `declarations`,
  `identifier`, `types` logic.
- Tests over the finding answer.
- The standing text and the script door are unchanged: `find_tool` encapsulates the lookup, and no finding global is
  named beside it.
