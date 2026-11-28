# Tasks

## 1. The refusal is witnessed in the run it happens in

- [x] 1.1 The refused requests are read out of the bridge's own journal
  Verify: journalctl over pibot.service for the 12 hours before this row closes returns 4 lines emitting run_error with the text naming a non-empty messages list, each in the same second as a rules watch line naming a rewritten request; the four times and the count are quoted in the proposal.
  Measured 2026-11-28: Measured 2026-11-28 from the bridge's own journal (journalctl --user -u pibot.service, 12-hour window): 11 lines carry the phrase, of which 4 are the bridge delivering the failure to the reader - 'pibot: emit run_error chat=62527213 draft="3" text="400: {\"type\":\"invalid_request_error\",\"message\":\"messages must be a non-empty list: send at least one message\"}"' - at 2026-11-28 01:38:48 and at 2026-11-27 17:22:06 (draft 5), 17:17:26 (draft 4), 17:12:07 (draft 3). In the last one the rewrite line stands in the same second: 'pibot: pi stderr pid=2036359: rules watch: the request this run is sending was rewritten with the live rules text (8747 characters, in its message part; the payload carries 230 message(s))', followed by 'run-ending: stated: kind= answer=false runes=0 stop=error'. Count: 4 refusals, 4 rewrite-adjacent seconds.

## 2. The rewrite hands back a request the provider accepts

- [x] 2.1 A guard that reads the handler's answer as pi's runner does fails against the wrapper
  Verify: bun test --timeout 30000 units/workbench/rules-watched-not-re-read.test.mjs fails while the handler returns an object holding the payload under a key, naming that what the provider receives carries no messages field of its own; it passes when the returned value is the payload itself and still carries the fresh rule, the sections beside it, its model, and its two messages.
  Measured 2026-11-28: Red first, against the code as it stood. bun test --timeout 30000 units/workbench/rules-watched-not-re-read.test.mjs answered '7 pass, 1 fail' with: 'AssertionError: the value the rewrite hands pi is not a request it can send: it carries no messages list of its own, and the fields it does carry are payload - which is what the provider answers 400 for' at units/workbench/rules-watched-not-re-read.test.mjs:213. The guard hands the handler's return value through the assignment pi's runner makes (dist/core/extensions/runner.js, emitBeforeProviderRequest: currentPayload = handlerResult).

- [x] 2.2 The handler hands the request back as a request, and both guard files stop unwrapping it
  Verify: the same test file answers 0 failures, units/workbench/reader-rule-write.test.mjs answers 0 failures with its system-field case asserted on the returned value itself, and no guard in either file reads a payload out of the handler's answer.
  Measured 2026-11-28: GREEN: the same file answers '8 pass, 0 fail' (Ran 8 tests) and units/workbench/reader-rule-write.test.mjs answers '9 pass, 0 fail' (Ran 9 tests) with its system-field case asserted on the value the handler returned. index.ts now ends the hook with 'return rewritten.payload;'; the kernel comment names the wrapper rather than a copy as the suspect; no guard in either file reads a payload key out of the answer.

## 3. The guard answers the same way every run

- [x] 3.1 The unit answers identically five runs in a row, and the types compile
  Verify: bun test --timeout 30000 units/workbench run five times reports the same pass and fail counts every time with 0 failures, and bun run typecheck exits 0. The standing rule that a check whose verdict moves between runs is a defect in the check is what asks for the five runs.
  Measured 2026-11-28: bun test --timeout 30000 units/workbench five times in a row: 407 pass, 0 fail, 'Ran 407 tests across 42 files' every time (1.54s, 1227ms, 1406ms, 1220ms, 1221ms). bun run typecheck exits 0 ($ tsc -p tsconfig.json, no output). The identical verdicts are what the standing rule about a check whose verdict must not move asks for; the first failure the red guard printed is quoted under row 2.1.

- [x] 3.2 The standing text pays more than the bound it was measured against, and the bound moves with the figures quoted
  Verify: bun test --timeout 30000 units/workbench/standing-voice.test.mjs fails while the composed standing text measures over the bound the case asserts, naming the character count it pays on every request; it passes when the case asserts a bound above the measured figure and its comment names the rules that moved it and what each measures.
  Measured 2026-11-28: Red first, in the words the case printed: 'AssertionError: the standing text costs 8486 characters on every request of every project on this machine; the bound is 8100 (the text measured 8546 before the rewrite, 4925 before the two habits the session review named, 7166 once the agent home's own rules moved into the text the extension reads from its own home, 7468 with the rule about answering the reader before the work goes on)'. Before that measurement the composed text stood at 8747; the red-first rule was reworded 1290 -> 1149 characters and the two rules the reader asked for on 2026-11-28 measure 438 and 442. GREEN: the bound now asserts 8600 with those figures named in its comment, and bun test --timeout 30000 units/workbench/standing-voice.test.mjs answers '8 pass, 0 fail'.

## 4. The copy the running agent loads carries it

- [x] 4.1 The installed package carries the fix
  Verify: ./install-extension.sh writes the unit's source into ~/.pi/agent/packages/pi-workbench, ./install-extension.sh --check answers installed for units/workbench/index.ts and units/workbench/kernel.js with nothing differing, and bun test --timeout 30000 installer.test.mjs answers 0 failures.
  Measured 2026-11-28: First run refused without --force, naming the installed copy it would not overwrite: 'differs ~/.pi/agent/packages/pi-workbench/units/workbench/index.ts (not the bytes this checkout ships; --force installs them, this run writes nothing)'. With --force: 'installed ~/.pi/agent/packages/pi-workbench/units/workbench/index.ts (from .../pi-workbench/units/workbench/index.ts)' and the same for kernel.js; ./install-extension.sh --check answers installed for every shipped file with 'declared ~/.pi/agent/packages/pi-workbench' and exit 0; bun test --timeout 30000 installer.test.mjs answers '4 pass, 0 fail'. The installed copy carries 'return rewritten.payload;' at its index.ts:4340.

## 5. The promise reaches the spec

- [x] 5.1 The promise reaches the spec
  Verify: openspec validate a-rules-rewrite-hands-back-a-wrapper-not-a-request --type change --strict answers valid with no issue.
  Measured 2026-11-28: openspec validate a-rules-rewrite-hands-back-a-wrapper-not-a-request --type change --strict answers: "Change 'a-rules-rewrite-hands-back-a-wrapper-not-a-request' is valid" - 1 item, no issue. The delta MODIFIES 'A change to the rules text is noticed while a session runs', copied whole with its three scenarios, and adds the scenario 'The rewritten request is one the model answers'.