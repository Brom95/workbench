# Design

## Context

See proposal.md - Why. `find_tool` is the machine's one finding door (`units/workbench/index.ts`). It ranks with our
own word-overlap ranker and names each tool with its arguments and description. Pi 1.9.0 ships the discovery: `api()`,
`searchCatalog()` and the BM25 ranker in `@earendil-works/pi-codemode` (MIT). The runtime import of that package
measured as resolving in the installed directory (a cache fallback) but failing in the checkout where the tests run,
and it couples the workbench to pi's internal package layout. The reader chose to write our own module based on pi's
logic rather than take pi's files or import at runtime.

## Goals / Non-Goals

**Goals:**
- `find_tool` answers like `api()`: a tool by name in any spelling with its whole documentation and signature, a
  namespace with its tools' signatures or an index of them, and a BM25 search that renders each hit's signature.
- The lookup is our own module, based on pi's logic, with a link to its source and MIT attribution where we derive from
  its code.
- Self-contained: the module calls only its own siblings, so the workbench never resolves pi at runtime.

**Non-Goals:**
- Not exposing `api()` to the model as a finding global; `find_tool` carries the lookup inside itself.
- Not changing the standing text or the script door - they name `find_tool`, and no finding global is named beside it.
- Not changing the three-result bound the reader named.
- Not registering a second tool for the same work.

## Decisions

### 1. Write our own discovery module based on pi's logic

Write our own module under `units/workbench/` that implements api-grade lookup - BM25 search, name resolution (loose
name, namespace-prefixed, `__`-suffixed), signature rendering, namespace view - based on pi's logic, studied from its
source (github.com/earendil-works/pi, `packages/codemode/src/`, version 1.9.0), with a link to the source and MIT
attribution where we derive from its code.

Why over the alternatives:
- **Take pi's files into the workbench (vendor)**: rejected - the reader chose our own code; this would maintain a copy
  of pi's code rather than our own.
- **Runtime import** (`@earendil-works/pi-codemode`): rejected - it measured as resolving in the installed directory
  but failing in the checkout where the tests run, and it couples the workbench to pi's internal package layout.

Our own module is self-contained, ours to maintain, and based on pi's logic (linked).

### 2. The find action ranks with the module's search and renders signatures

The find action ranks with the module's BM25 search and renders each hit's signature, so the answer carries the tool's
signature. It keeps the three-result bound, the skill routing, the refusal shape and the bash fallback.

### 3. Name and namespace lookup reach the module's resolution

A query that names a tool reaches it by the module's name resolution (any spelling, suffix, namespace prefix) with its
whole documentation and signature. A query that names a catalog group reaches that group's tools through the module's group view
(signatures or an index). The workbench has no pi-style namespaces; the TOOL_CATALOG groups serve
as the namespace concept (the reader's word of 2026-12-10). The call form stays `await tools.find_tool({ query })`; the query resolves to a tool name, a
namespace or a search phrase.

### 4. One door, no finding global

`find_tool` stays the one door. `api()` is not registered as a tool the model calls; the standing text and the script
door are unchanged.

## Risks / Trade-offs

- [Our implementation diverges from pi's behavior] -> base it on pi's logic (linked); tests cover the api-grade
  behaviors (name any spelling, namespace, search signatures).
- [We maintain our own code] -> the reader chose this; the code is ours, based on pi's logic.
- [License: code derived from pi's] -> MIT attribution and a link to pi's source where we derive.
- [api()'s search defaults to six hits] -> find_tool caps at three, the bound the reader named.
- [The whole-name reading changes shape] -> the module's resolution is a superset of the current whole-name reading; the
  spec delta upgrades that requirement.

## Migration Plan

Internal change; no migration. Rollback is reverting the commit.
