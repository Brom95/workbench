## 1. Work

- [x] 1. The offer states the aim and names the skill
  Verify: a test composing the offer for an archived change is red until the composed message names session-harness-analysis and states the aim of a harness that works faster and fails less
  Specify: openspec/specs/agent-tool-review/spec.md#The kernel offers the analysis after a change is archived
  Depends: —
  Measured 2026-11-29: Test units/workbench/archive-offers-analysis.test.mjs against the tree this change starts from: the first failure printed was "AssertionError: the offer does not name the skill that carries how an analysis is run: The session analysis offer, from the workbench kernel." and the run reported 1 pass, 2 fail. After sessionAnalysisOffer gained the aim line and the skill line: (pass) the offer names the run's tool and rule use, not the change's own record, and the kernel starts nothing itself, and the file reports 3 pass 0 fail [38ms]. The whole workbench suite stands at 562 pass 0 fail across 63 files [6.14s].

- [x] 2. The shipped skill carries how an analysis is aimed and run
  Verify: a test reading the shipped skill file is red while the file is absent, and the standing skill measure reports the skill with activation, procedure and end all present
  Specify: openspec/specs/agent-tool-review/spec.md#A skill carries how a session analysis is aimed
  Depends: 1
  Measured 2026-11-29: Same test file, run before the skill existed: "ENOENT: no such file or directory, open '<workspace>/pibot_project/pi-workbench/skills/session-harness-analysis/SKILL.md'" (1 pass, 2 fail). With skills/session-harness-analysis/SKILL.md written: (pass) the shipped analysis skill states its aim in its first lines, 3 pass 0 fail. measure/skill-structure-scan.mjs --skills-dir=skills prints the row session-harness-analysis chars=3184 longSentences=8 activation=yes procedure=yes end=yes, parts missing: 0, and install-extension.sh copies every file under skills/, so the skill is shipped without a manifest edit.

- [x] 3. The rules text gains no analysis rule and its bound holds
  Verify: the rules-length guard is green and a search of ~/.pi/agent/RULES.md for an analysis rule returns nothing, so the standing prompt did not grow for this work
  Specify: openspec/specs/agent-instruction-voice/spec.md#Only one file on the machine holds standing agent rules
  Depends: —
  Measured 2026-11-29: grep -c -i analysis ~/.pi/agent/RULES.md returned 0 - the machine's rules file holds no analysis rule and gained none - and the file stands at 12,171 characters against the 12,300 bound its budget holds. The rules guards are green: bun test units/workbench/rules-stand-in-every-request.test.mjs units/workbench/rules-have-one-source.test.mjs reported 5 pass 0 fail [36ms], and the whole suite 562 pass 0 fail across 63 files [6.14s].