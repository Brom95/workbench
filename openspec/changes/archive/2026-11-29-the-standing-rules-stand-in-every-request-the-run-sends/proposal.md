# Proposal

## Why

The reader's word of 2026-11-29 names how this is meant to work: "Правила внедряются в контекст. Чтобы не перечитывать их каждый раз мы храним прочитанный вариант правил в памяти. Когда правила меняются, расширение обновляет кеш правил в памяти и продолжает его внедрять. Правила ВСЕГДА должны быть в контексте". He also said it is not an instruction for the agent - it is how the extension must work.

What the extension does today is half of it. The read text is held: `rulesReading` keeps the text it read and re-reads only when the file's stamp moves. The injection is not standing: `before_provider_request` returns at once unless the session is marked out of date, so the rules text is put into the one request that follows a change and into nothing else, and `payloadWithRules` gives up when a request's system text carries no rules section to replace. A run whose rules never moved sends whatever the composition handed it, and a run whose request lost the section - after a compaction, for instance - is left without the rules and nothing notices.

## What Changes

- The hook stops waiting for a marked change: every request the run sends is checked, the rules section is replaced when the request carries one, and the held rules text is added when it carries none.
- The held reading stays a reading: the file is read when its stamp moves, and the held text answers the requests between changes.
- The journal line says which of the two happened - replaced or added - and names the request it touched.

## Capabilities

### Modified Capabilities

- rules-reach-a-running-session: the standing rules are in every request, with the held text as what is put in.

## Impact

- units/workbench/index.ts - the `before_provider_request` handler.
- units/workbench/kernel.js - `payloadWithRules` gains the add-when-absent route.
- units/workbench/ - the case that reads a request with no rules section in it.
