## REMOVED Requirements

### Requirement: The duty to check the step stands in the standing text the run is greeted with

**Reason**: the duty is carried where it can be answered - inside the answer of the step whose action shape a
standing rule governs, by «A reminder reaches the run at the step the rule governs, and stops nothing», which this
change does not touch. The standing copy was composed three times into every request the run sent (79 characters at
the close of each marked rules block and 153 as the closing `rules_check` section) and named no step at all.
**Migration**: nothing is written in its place and no rules text changes. `RULES_REMINDER_LINE`,
`RULES_CHECK_SECTION` and `RULES_CHECK_LINE` leave `units/workbench/kernel.js`; each marked rules block closes at
its own last line and the composition adds no closing section.
