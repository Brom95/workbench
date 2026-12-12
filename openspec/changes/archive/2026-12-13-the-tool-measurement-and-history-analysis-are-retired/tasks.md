# Tasks

## 1. The measurement skills are retired

- [x] 1.1 Remove the skills review-agent-tool-description and review-agent-tool-measurement, and swap the two mentions in the tests that name them: the fixture body in entry-skill-body-bound.test.mjs and the CHECKLIST path in claim-names-what-reruns-it.test.mjs take another shipped skill's body, and skill-call-pairs.js drops the two rows. Verify: both paths read back absent by ls, and bun test over the skills-guard tests answers 0 fail.
  Measured 2026-12-12: ls skills/review-agent-tool-description skills/review-agent-tool-measurement answers No such file or directory; bun test over the skills-guard files answers 17 pass 0 fail; the whole suite (bun test --timeout 30000) answers 760 pass 0 fail across 118 files
- [x] 1.2 Trim skills/review-agent-tools/SKILL.md: item 11 carries the four parts of a description in-body, the routing table section is removed, and "Where this skill ends" drops the measurement clause; the metadata version moves. Verify: grep shows the file names no removed skill path, and the suite answers 0 fail.
  Measured 2026-12-12: grep over skills/ names no review-agent-tool-description or review-agent-tool-measurement path and no 'description skill named below'; skills/review-agent-tools/SKILL.md stands at 6784 characters under the 8000 entry bound; bun test --timeout 30000 answers 760 pass 0 fail across 118 files

## 2. The measurement harnesses are retired

- [x] 2.1 Remove units/gates/ (arms.mjs, its test, fixtures, tasks) and units/workbench/mutate.mjs with mutate.test.mjs. Verify: the paths read back absent by ls, package.json's files name none of them, and the suite answers 0 fail.
  Measured 2026-12-12: ls units/gates units/workbench/mutate.mjs units/workbench/mutate.test.mjs answers No such file or directory; units/ holds workbench alone; bun test --timeout 30000 answers 747 pass 0 fail across 116 files

## 3. The docs and the whole machine answer

- [x] 3.1 README.md drops the units/gates line and any mention of the removed skills, and CHANGELOG.md gains the entry for this retirement. Verify: grep over README.md and CHANGELOG.md names no removed path outside the entry, and bun test plus tsc answer 0 fail with the machine rule line "A review of a tool this repository adds" still resolving to the skill that stays.
  Measured 2026-12-12: grep over README.md names no removed path; the CHANGELOG entry carries the retirement and nothing else names the removed paths outside it; the rule line at rules/skill-and-tool-rules.md:37 still routes to review-agent-tools, which stands; bun test --timeout 30000 answers 747 pass 0 fail across 116 files and tsc -p tsconfig.json exits 0

## Workflow follow-up

- Archive the change after the reader reviews the plan and the work is closed.
