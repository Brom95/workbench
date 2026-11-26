# Tasks

## 1. The unit reads its own repository

- [ ] 1.1 The door text and the measures name this repository's paths
  Verify: bun test --timeout 30000 measure/session-scan.test.mjs holds the pointer case green - the usage block of measure/wrapper-call-scan.py and the path the report prints both open from this root - and the whole suite of this repository answers 0 fail.
- [ ] 1.2 The door-text budget is measured over this unit's doors alone
  Verify: a budget test standing in this repository fails when the composed door text of this unit passes its bound; the bridge's own doors are counted in the bridge's suite.
- [ ] 1.3 The unit's own names stop borrowing the bridge's
  Verify: a case-insensitive grep over units/workbench, measure and skills answers 0 hits for the bridge's names (the package directory name, the record file, the environment variables, the prompt tag); today it answers 179, all of them machine names the unit reads rather than code it imports - quoted in row 1.1's evidence.
- [ ] 1.4 Rename the record file to one name both installers write, and migrate what a running machine already holds
  Verify: red first: a case in pibot's installer test names the record file the installer must write under the new name and fails against the installer that still writes the old one; green after, with the installer's --check reading the new name, a running install migrated (the old file renamed, nothing copied), and both repositories' suites green.
- [ ] 1.5 Rename the workbench's own settings names and its output tag, and say plainly what a machine must change
  Verify: red first: the names guard in units/workbench fails naming the environment variables and the prompt tag the unit still reads and writes; green after the rename, with the migration note naming each setting a running machine must carry to the new name, and a check that reports an old name still set rather than silently reading the new one.