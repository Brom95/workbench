# Proposal: the self-review mechanism is removed

## Why

The reader named the removal: «self review в таком виде нам тут не нужен, можно убрать» (2026-12-09), and his tap
«Всё» on the question of what exactly leaves - the unit, the capability spec, the session-harness skills and the
machine rule line that offers the analysis.

Measured against the mechanism as it stands: it groups the failures of this machine's session records into six
families, decides whether a finished change already covers a family by hunting that family's guard words in the
archived change's spec delta, and states one proposal per family that repeats with no cover. The coverage hunt reads
prose, so a change that fixes a mistake and is archived still leaves its family owed - measured 2026-12-09, the
half-applied family answered "owed: a half-applied edit - 7 times" on the same day its own change was archived,
because its requirement names the mechanism ("the writing calls of one script over one file are settled in the order
the script writes them") and not the mistake ("half-applied", "partial apply"). Closing that would have meant editing
the capability's own requirement, which the capability states as the mechanism itself. The unit also carries no live
copy: `find` over `/home/brom/.pi/agent` finds no `review-core.js` outside the checkout, so the reading runs only
from this repository.

## What Changes

- The unit leaves the checkout: `units/self-review/` - `review-core.js`, `review.mjs`, `review.test.mjs` - and the
  workbench test whose comment names the reading among the rule names.
- The capability leaves the store: `openspec/specs/self-review/spec.md` and its six requirements. The disciplines
  that stand beside the reading are carried elsewhere, measured: `openspec/specs/openspec-workflow-access/spec.md`
  carries the named word, and `openspec/specs/work-goal-lifecycle/spec.md` carries the stage after the reader's
  approval and the goal the archive clears.
- The three skills that carry the reading leave the checkout: `session-harness-analysis`,
  `session-harness-outcomes`, `session-harness-reading`. The installer walks `skills/` of the checkout and retires
  what an older install left behind, so the installed copies retire with them.
- The rule line that offers the analysis leaves `rules/skill-and-tool-rules.md` and the live machine rules text, and
  `rules/retired-rule-lines.md` carries the line it said.
- The two mentions in `README.md` are re-cut: the skill the stand-up names, and the line describing what the
  checkout carries.

## Impact

- The machine stops offering an analysis of a finished run at a boundary and stops counting families of mistakes.
  What a finished run owes stays what the reader asks for; the boundary keeps carrying the question to the reader and
  nothing else.
- Standing for the reader's word, not worked here: the active change `an-edit-without-a-read-keeps-repeating` was
  born of this reading - its own proposal says the finding came from `units/self-review/review.mjs`. Whether it is
  retired with the mechanism or kept is his call, and this change touches no row of it.
