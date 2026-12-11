# Proposal

## Why

The machine has no skill for reviewing a change before it merges, and no skill for the test-first discipline. A change is judged ad hoc: working-with-code carries what a test is held to and the order a run walks, but nothing carries a multi-axis review of a diff or a pull request, and nothing carries the test-first discipline with its guard against a suite that inflates. The reader asked for the best solutions for tests and code review to be integrated into the workbench (his word of 2026-12-12).

The ecosystem was searched before the skills were written. obra/superpowers (MIT, 336k stars) carries the most rigorous test-driven-development skill (Iron Law, verify-red/verify-green, whole-suite rule, rationalizations); addyosmani/agent-skills (MIT, 124k stars) carries code-review-and-quality (five-axis review, quality gates, severity labels, mutation-checked tests). Both are MIT, but their bodies are written for other hosts and fail this machine's guards as foreign trees, so the disciplines are carried as this machine's own MIT writing, author brom, with the anti-inflation guard the reader's concern of 2026-12-12 named. The finding and the weighing stand in design.md.

## What Changes

- The machine gains an entry skill `review-a-change` carrying the review of a change before it merges: understand the intent, review the tests first and check them by experiment, walk the implementation across five axes, categorize findings by what each requires, verify the verification, and name the move that removes a structural problem.
- The machine gains an entry skill `test-driven` carrying the test-first discipline: write the failing test, watch it fail, write the minimal code, watch it pass, run the whole suite, refactor after green - and keep the tests lean by testing behavior through the public interface, not the implementation.
- The skill-call table pairs each with the calls its procedure reaches for (`read`, `grep`, `bash`, `python`), and each body names them.
- The entry-skill body bound guards both (they join the guarded entry list).
- The machine rules text carries one route line each naming the situation and the entry skill; the installer writes them into the live text and ships both skills to the installed package.
- Two new spec capabilities `change-review-procedure` and `test-driven-procedure` state what each carries.

## Capabilities

### New Capabilities

- `change-review-procedure`: the order a review of a change walks before it merges, the axes it judges across, the weight each finding carries, and the tests it checks by experiment.
- `test-driven-procedure`: the order a feature or defect is worked test-first, the invariants that keep the tests lean, and the work the discipline is not asked for at every step.

### Modified Capabilities

No existing capability's requirements change. This change adds two skills the routing requirements already guard - how a route line names one entry skill and how a skill body names the calls its procedure uses - and those requirements stand unchanged.

## Impact

- `skills/review-a-change/SKILL.md` and `skills/test-driven/SKILL.md` (new), shipped by the installer to the installed package.
- `units/workbench/skill-call-pairs.js` (two rows), `units/workbench/entry-skill-body-bound.test.mjs` (the guarded entry list), `units/workbench/code-rules-stand-in-one-route.test.mjs` (the catalog line count moves to eight).
- `rules/skill-and-tool-rules.md` (two route lines) and the live `~/.pi/agent/MACHINE_RULES.md` (written by the installer).
- `openspec/specs/change-review-procedure/spec.md` and `openspec/specs/test-driven-procedure/spec.md` (new capabilities, synced at archive).
- No tool is registered: `read`, `grep`, `bash` and `python` are the machine's own calls, already carried. No transport, no bridge and no pibot-side code is touched.
