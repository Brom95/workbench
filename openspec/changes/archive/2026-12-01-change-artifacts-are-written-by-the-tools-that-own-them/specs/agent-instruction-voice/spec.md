## REMOVED Requirements

### Requirement: The cost of the instruction text is measured against a stated bound

**Reason**: the reader's word of 2026-12-01 - «Мы отменяем надзор и измерения и советы», taken again as «И здесь
тоже» and «Широко» - cancels the standing measurements the machine keeps over its own text, so no watched rules
text is measured in characters against a stated bound and no rewrite names a figure before and after.

**Migration**: the bounds themselves stay where the extension holds them (`RULES_LIMITS` and
`MACHINE_RULES_LIMITS` in `units/workbench/kernel.js`), and the writing tool still refuses a rule it cannot keep
beside the ones a rules file already holds, naming the count it measured. What is withdrawn is the standing
reading over the watched texts: `measure/rules-length-budget.mjs` and its guard are removed by this change, and
the instrument list that named them no longer names them.
