# Tasks

## 1. The unit reads its own repository

- [ ] 1.1 The door text and the measures name this repository's paths
  Verify: bun test --timeout 30000 measure/session-scan.test.mjs holds the pointer case green - the usage block of measure/wrapper-call-scan.py and the path the report prints both open from this root - and the whole suite of this repository answers 0 fail.
- [ ] 1.2 The door-text budget is measured over this unit's doors alone
  Verify: a budget test standing in this repository fails when the composed door text of this unit passes its bound; the bridge's own doors are counted in the bridge's suite.
- [ ] 1.3 The unit's own names stop borrowing the bridge's
  Verify: a case-insensitive grep over units/workbench, measure and skills answers 0 hits for the bridge's names (the package directory name, the record file, the environment variables, the prompt tag); today it answers 179, all of them machine names the unit reads rather than code it imports - quoted in row 1.1's evidence.