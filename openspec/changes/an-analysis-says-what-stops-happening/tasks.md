# Tasks

## 1. The shipped skill states the report shape


- [x] 1.1 The shipped skill states the report shape
  Verify: a test reading the shipped skill is red until its closing section names what stops happening as the way a finding is reported and names the deliberate not-proposed case; measure/skill-structure-scan.mjs still reports activation, procedure and end present for the skill
  Measured 2026-11-29: Test units/workbench/archive-offers-analysis.test.mjs against the tree before the skill gained the shape. First failure printed: "AssertionError: the skill does not state that a finding is reported by what stops happening once it is worked: hing worth changing: saying so is a complete result, and opening a change to have one is the failure this skill" - the case reported (fail) the shipped analysis skill states its aim in its first lines. After the closing section of skills/session-harness-analysis/SKILL.md was rewritten: the whole workbench suite 562 pass 0 fail across 63 files [5.84s], and measure/skill-structure-scan.mjs --skills-dir=skills prints session-harness-analysis chars=3532 longSentences=8 activation=yes procedure=yes end=yes, parts missing: 0.