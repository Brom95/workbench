# Tasks

## 1. The writing door can open a capability a project does not hold

- [x] 1.1 A test quotes the refusal the writing door answers for a capability the project does not hold yet
  Verify: red first: bun test --timeout 30000 units/workbench/openspec-new-capability.test.mjs fails quoting the door's own words for a specs delta whose capability has no directory under openspec/specs/ - "a delta is written for a capability that already has a directory ... and no directory is created by this call" - and fails a second time when the sentence naming the capabilities the project holds prints anything beside their names.
  Measured 2026-11-26: Measured 2026-11-26: RED FIRST, quoted from bun test --timeout 30000 units/workbench/openspec-core.test.js with the two new cases added - 84 pass, 1 fail: «AssertionError: a delta that opens a capability was refused: the project holds no capability named "tool-surface-discovery": a delta is written for a capability that already has a directory under openspec/specs/, and no directory is created by this call. The capabilities this project holds: agent-instruction-voiceNaN». The trailing NaN is the door's own text: the sentence carried «+ +" where it means «+", so the list of capabilities it prints ended in a number that is not one. GREEN: the specs branch of units/workbench/openspec-core.js (specsDeltaFile) accepts a delta whose requirements are all ADDED, answers newCapability, and refuses a MODIFIED or REMOVED delta aimed at an absent capability, naming that capability and the ones the project holds - 85 pass, 0 fail in that file.

- [x] 1.2 A specs delta may introduce a capability, and the delta lands in the change that names it
  Verify: the same file answers 0 fail: a delta for a capability the project holds no directory for is written to changes/<change>/specs/<capability>/spec.md and the answer says the capability is new; a capability name carrying a path separator or a dot-dot stays refused.
  Measured 2026-11-26: Measured 2026-11-26: RED FIRST at the door, quoted from bun test --timeout 30000 units/workbench/workbench.wiring.test.mjs - 112 pass, 1 skip, 1 fail: «AssertionError: a delta for a capability the project has no directory for is refused: {"file":"/tmp/work-project-BrkQXx/openspec/changes/write-door-change/specs/beta-capability/spec.md",...}». GREEN, same file: an ADDED delta for beta-capability is written inside the change, the answer says «capability beta-capability is new to this project ... the archive is what creates openspec/specs/beta-capability/spec.md», no directory appears under openspec/specs/, and a MODIFIED delta aimed at gamma-capability is refused naming alpha-capability, carrying no NaN and writing no directory. Whole suite: 347 pass, 1 skip, 0 fail across 26 files; bun run typecheck clean. On the code on disk, through the new measure/openspec-door-call.mjs: openspec_write answered «wrote changes/an-extension-writes-its-own-openspec-change/specs/openspec-subproject-roots/spec.md (3588 characters), kind specs» with «capability openspec-subproject-roots is new to this project», and openspec validate --strict answered valid: true with 0 issues. The door inside this session's own process still answers the old refusal - a pi process keeps the tool table it started with - which is why the new script exists.

## 2. A door call names a sub-project of the directory it stands in

- [ ] 2.1 A root search standing above several repositories names the roots it finds and refuses until one is named
  Verify: red first: a case in units/workbench/openspec-core.test.js asks for the root of a directory that holds no openspec/ while two of its children do, and fails against the shape locateRoot answers today ("no OpenSpec root here"); green after, the answer names both children by the directory name that holds them and states that no call writes until one is named.

- [ ] 2.2 The stores question answers both kinds of root in one list
  Verify: openspec_project { action: "stores" } prints, in one answer, the ids the CLI registry holds and the sub-projects of the session's own directory that hold an openspec/ root, each entry marked registry or sub-project, with the open-row count of every active change of each.

## 3. The store argument reaches the doors that write and the entries of a batch

- [ ] 3.1 The doors that write take the store argument the doors that read already take
  Verify: red first: a call of openspec_write naming store "pi-workbench" for a change opened in that repository is answered today from the session's own root - the refusal quotes the bridge repository's path, quoted in this row's evidence - and the same call writes inside the named store after the row. openspec_row_close and openspec_work carry the argument the same way.

- [ ] 3.2 Every entry of a batch query carries its own store
  Verify: red first: one openspec_query holding a calls list whose every entry names store "pi-workbench" answers today with the bridge repository's active changes (10 of them, named in the refusal text quoted in the proposal); after the row the same call answers with the named store's changes and each answer names the root it came from.

## 4. A session standing above several roots is told what it can write in

- [ ] 4.1 A session standing above several roots is told which ones it can write in
  Verify: a case over the composed run-start briefing fails while a session above a directory holding two OpenSpec sub-projects is handed the text meant for a project with no root, and passes when the briefing names both roots with their open-row counts and the argument that names one.

## 5. The machine shows it working
- [ ] 5.1 A change of the translation service is opened and written in its own root by one call
  Verify: a measurement, not a test - the quoted answers of openspec_change action=new and openspec_write with store "pi-translator" name the path under <workspace>/pi-translator, and the reading of openspec_query action=changes with that store lists the change there.
- [ ] 5.2 The queued relocation change holds its proposal in the repository that owns the doors
  Verify: the proposal of the-tool-specs-move-to-the-extension-that-writes-them stands under <workspace>/pi-workbench/openspec/changes/ with its Why naming the two capability directories it moves and how many requirements each holds today, quoted from openspec_query action=list.