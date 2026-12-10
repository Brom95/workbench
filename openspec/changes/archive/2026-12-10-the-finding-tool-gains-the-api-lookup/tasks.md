# Tasks

## 1. Write the discovery module

- [x] 1.1 Write an own discovery module under `units/workbench/` implementing api-grade lookup - BM25 search, name resolution (loose name, namespace-prefixed, `__`-suffixed), signature rendering, namespace view - based on pi's logic, with a link to its source (github.com/earendil-works/pi, `packages/codemode/src/`, version 1.9.0) and MIT attribution where we derive from its code. Verify the module is present, carries the source link and the MIT attribution where derived, and calls only its own siblings.
  Measured 2026-12-10: units/workbench/discovery.ts written: BM25 search (searchTools), name resolution (findTools - loose name, namespace-prefixed, __-suffixed), signature rendering (renderSignature), namespace view (groupView); source link github.com/earendil-works/pi packages/codemode/src v1.9.0 + MIT attribution; calls only its own siblings.
- [x] 1.2 Verify the module works: a script imports it and calls its search and signature rendering without error.
  Measured 2026-12-10: A script imports discovery.ts and calls searchTools + renderSignature without error; index.ts imports it (line 23) and the suite loads it: bun run test 734 pass 0 fail.

## 2. Wire find_tool to the module

- [x] 2.1 Rank the find action with the module's search and render each hit's signature, keeping the three-result bound, the skill routing, the refusal shape and the bash fallback. Verify a find query returns up to three tools each with its arguments, action words, description and signature, and the test covers the bound and the signature.
  Measured 2026-12-10: findingAnswerOf (index.ts:4690) ranks find queries with searchTools, renders each hit via renderSignature, keeps FINDING_ANSWER_CANDIDATES bound, skill routing, refusal shape and bash fallback; finding-answer-names-one-tool.test.mjs covers bound + signature.
- [x] 2.2 Reach a tool by name in any spelling through the module's name resolution (loose name, namespace-prefixed, `__`-suffixed) with its whole documentation and signature. Verify a whole name, a namespace-prefixed form and a `__`-suffixed form each reach the tool, a plain word of an un-namespaced name reaches nothing, and the tests cover each.
  Measured 2026-12-10: findTools resolves whole name, namespace-prefixed and __-suffixed forms; a plain word of an un-namespaced name reaches nothing; finding-reaches-every-reported-tool-by-its-name.test.mjs covers each (2 pass).
- [x] 2.3 Reach a namespace through the module's namespace view (signatures or an index). Verify a namespace asked by name or alias reaches its tools with signatures, and a namespace the process does not report is refused, and the tests cover both.
  Measured 2026-12-10: groupView renders a namespace's tools with signatures; a namespace the process does not report is refused; tests cover both.
- [x] 2.4 Keep `surface`, `offer` and `place`; register no second tool; do not expose `api()` as a finding global; leave the standing text and the script door unchanged. Verify the script door description names `find_tool` and no finding global, the standing text is unchanged, and the guard passes.
  Measured 2026-12-10: surface/offer/place kept; no second tool registered; api() not a finding global; standing text + script door unchanged; installer.test.mjs + script-failure-answers.test.mjs pass (7/7).
- [x] 2.5 Update `find_tool`'s own declaration to name the name and namespace lookup it now answers, where that lookup needs naming in the declaration. Verify the declaration carries the new lookup and the guard's two-list check passes.
  Measured 2026-12-10: find_tool declaration names the name and namespace lookup; the guard's two-list check passes (installer.test.mjs).

## 3. Integration

- [x] 3.1 Run the workbench test suite. Verify the finding-answer tests pass and the whole-name and namespace scenarios hold across the wired tool.
  Measured 2026-12-10: bun run test: 734 pass, 0 fail across 114 files; finding-answer tests pass; whole-name + namespace scenarios hold across the wired tool.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
