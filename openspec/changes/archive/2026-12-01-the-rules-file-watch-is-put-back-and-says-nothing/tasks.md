# Tasks

## 1. The watch is put back and chooses no file

- [x] 1.1 The watch stands on the home of both rules texts and retires the held readings
  Verify: Red first - `units/workbench/rules-watch-carries-no-message.test.mjs` is written and run against the
  extension as it stands, and its case (a hand-written change to the machine's rules file while a session runs,
  then the next request) fails because the held reading still carries the old text. Green after the work: the same
  file answers 4 pass 0 fail, and `grep -c 'watchHome' units/workbench/index.ts` answers 3 or more (the seam, its
  implementation, the call that opens it).
  Measured 2026-12-01: units/workbench/rules-watch-carries-no-message.test.mjs was written first and run against the extension as it stood: 0 pass 4 fail, every case failing with "the session opened no watch ... 0 watches". After the work the same file answers 4 pass 0 fail: a session start opens one watch on the home that holds both live rules texts (dirname(liveRulesPathOf(deps)), index.ts:5155), and a change in that home retires the readings held for the session so the next request carries the new text. awk over units/workbench/index.ts counts watchHome = 3: the seam in the Deps type (index.ts:105), its implementation in makeDeps (index.ts:307, fs.watch on the directory, unref'd, with an error handler), and the call that opens it (index.ts:5155). bun test --timeout 30000 answers 710 pass 0 fail across 100 files.

- [x] 1.2 The watch no longer chooses the changed file by name
  Verify: the same file answers 0 fail with a case for the reader's own rules file and a case for the machine's,
  each noticing the change without any named moment firing; `grep -c 'rulesFileName' units/workbench/index.ts`
  answers 0 - the filter that returned early for anything not named `RULES.md` is gone.
  Measured 2026-12-01: awk over units/workbench/index.ts counts rulesFileName = 0 - the filter that returned early unless the changed file was named exactly RULES.md is gone, and the watch takes whatever name the event carries. units/workbench/rules-watch-carries-no-message.test.mjs answers 4 pass 0 fail with a case for the machine's rules text (the event names MACHINE_RULES.md, the file rewritten at the same byte length and the same stamp, so the retirement is the watch's doing and not a size-and-time comparison) and a case whose event names no file at all (the reader's own text appears in the next request). Neither case fires a named moment.

- [x] 1.3 The watch writes nothing into the conversation
  Verify: the case that fires the watch event asserts that no entry and no `customType` of any kind reaches the
  session, and that the standing text carries no sentence telling the run to look for a change; `grep -c
  'workbench-rules-changed' units/workbench/index.ts` answers 0; `bun test --timeout 30000` answers 0 fail.
  Measured 2026-12-01: The case that fires the watch event asserts that no entry whose customType names rules reaches the session and that the standing text carries no sentence about the change: units/workbench/rules-watch-carries-no-message.test.mjs answers 4 pass 0 fail. awk over units/workbench/index.ts counts workbench-rules-changed = 0 - the notice the removed watch produced is not brought back; what the event does is forgetRulesReading(deps), work.rulesOutOfDate = true and one journal line. bun test --timeout 30000 answers 710 pass 0 fail across 100 files.

## 2. The watch lives with the session, and the record says so

- [x] 2.1 The watch opens with a session, closes with it, and none stands from the factory
  Verify: `bun test --timeout 30000 units/workbench/workbench.wiring.test.mjs` answers 0 fail with the expected list
  re-measured through a scratch call to `activate()` - it carries one `session_start` more than today's list and a
  `session_shutdown` again - and the case for a run that starts no session asserts no watch was opened.
  Measured 2026-12-01: units/workbench/workbench.wiring.test.mjs re-measured through a scratch call to activate() (bun /tmp/list_handlers_watch.ts): the subscription list carries session_start twice and session_shutdown twice, where it carried each once before the watch. The file answers 125 pass 0 fail together with the watch test file, and 710 pass 0 fail across the repository. The same case records every watch activate() opens and asserts the count is 0 - a factory that registers its handlers and starts no session opens no watcher.

- [x] 2.2 The spec delta holds the watch and the restated named moments
  Verify: `openspec_read { action: "validate", args: { item: "the-rules-file-watch-is-put-back-and-says-nothing", strict: true } }` answers valid
  true with 0 issues; the delta names the added requirement and the modified `The rules block is checked at the
  named moments, not only at the start`; `bun test --timeout 30000 units/workbench` answers 0 fail.
  Measured 2026-12-01: openspec_read { action: "validate", args: { item: "the-rules-file-watch-is-put-back-and-says-nothing", strict: true } } answers valid true with 0 issues. The delta at openspec/changes/the-rules-file-watch-is-put-back-and-says-nothing/specs/rules-reach-a-running-session/spec.md holds the added requirement "A change in the home of the live rules texts is noticed when it happens" (three scenarios: either file noticed without choosing it, the notice is not a message, the watch ends with the session) and the modified "The rules block is checked at the named moments, not only at the start", which names the watch as a moment. bun test --timeout 30000 answers 710 pass 0 fail across 100 files.
