# The finding door reads Cyrillic, the script door names its globals, and the research procedure runs what it judges

## Why

Three findings of 2026-12-18, worked after the reader asked for a review of the codemode description against https://docs.pi.dev/latest/codemode:

- The script door's description - the composed call-shape part - names none of the sandbox globals a script holds besides tool calls (`text()`, `console.log`, `image()`, `exit()`, `store()`/`load()`), none of the bounds `@options` carries (the output default, the head-and-tail cut with its temp file, the timeout as a hard deadline including the wait for a worker), and none of what a failed script leaves behind or the memory bound. A run reads the part as the whole door and never reaches for state across calls, images, or the temp file a cut output leaves.
- The finding answer cuts a question with `/[^a-z0-9]+` at four sites (units/workbench/index.ts, lines 4508, 4574, 4670, 4692) and the BM25 tokenizer of discovery.ts carries the same ASCII-only cut, so a question in Cyrillic yields zero terms: the answer refuses with "names none of the work" where the work was named. Measured live 2026-12-18: «задать вопрос мастеру» refused, the same question in English ranking web_search and web_fetch. This is the cause under the refusal-the-reader-watched that the standing text works around with a paragraph.
- The research review of the day delivered a judgement - "find_tool works as declared" - from the declaration read in the source, and the reader had to ask whether the run had run the tool at all. The research skill and its rule line send the run to sources and measurements of files, but nowhere state that a judgement of how a tool behaves rests on the tool run.

## What Changes

- The call-shape part of the standing text gains four lines: the globals a script holds and what each does, the bounds `@options` carries with their defaults and the cut a long output takes, what a failed script leaves (partial output, calls not undone, `Promise.allSettled()`), and the memory bound with no script inside a script. The call-span guard still reads the nine call spans it reads today - a global is not a tool call.
- The finding answer's word splitting becomes script-agnostic - one shared terms reading over `/[\p{L}\p{N}]+/u` at the four query sites of index.ts and in the tokenizer of discovery.ts - so a question in any script ranks, and a question no tool answers is met with the no-tool answer naming bash rather than a refusal that claims no work was named.
- The research-and-analysis skill gains the live-run step: a judgement of how a tool or a code path behaves rests on the tool run, in the language the reader writes in, before the judgement is delivered. The research rule line of the machine rules text carries the clause.
