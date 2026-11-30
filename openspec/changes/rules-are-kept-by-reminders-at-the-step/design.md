# Design: rules are kept by reminders at the step

## Decision 1. The refusal goes out; the reminder takes its place

Reader's word of 2026-11-30, written into the machine's rules text: rules are established, tools are not restricted; when a rule is not followed, the search is for a way the agent does not forget it. Rejected: keeping the openspec_close refusal on the ground that it gates the agent's own bookkeeping rather than the operator's work - the shape is the same, and the reader named the shape as not ours.

## Decision 2. The reminder travels in the answer of the call that acts

The line is written into the result of the call that performs the step - closing a row, writing a planning record - so it arrives at the moment the action has happened and the next action is being chosen. Rejected: a hook that stops the call before it happens (the industry shape, PostToolUse/PreToolUse guards, seen in the oh-my-openagent features reference read 2026-11-30) - that is the restriction this change takes out. Rejected: a rule list re-injected at the run start - the run already carries the rules text at every request, and the standing reading shows the breaches happen with it present.

## Decision 3. Only the rules the step can actually break are named

The kernel already holds the vocabulary that matches a rule to an action shape (RUN_GROUNDS, RUN_ACTIONS, RUN_MEASURES, RULE_ACTION_SHAPES in units/workbench/kernel.js, written by rules-are-complied-with-and-reconciled-at-every-boundary row 1.2). A step reminder is composed from that vocabulary: the call names what it did, the vocabulary answers which rules govern that action, and the reminder quotes the rule numbers with the shape. Rejected: naming every rule at every step - 14 rules and 1976 characters at every tool result, which is the buried-middle shape Lost in the Middle (arXiv 2307.03172, read 2026-11-30) measures as the least used part of a context.

## Decision 4. The reminder says what the step owes and which call pays it

A line that only names a rule is a second copy of text the run already carries. The line names the rule number, the shape it governs, what this step owes, and the call that pays it (for the research reading: web_search or web_fetch, run_measure, journal, agent_files, vcc_recall, recorded with openspec_work action note). Rejected: quoting the rule's wording - the reconciliation entry already refuses to restate rule wording for the same reason, and a quote multiplies the cost without adding a step.

## Decision 5. Success is the standing reading's count, not a claim

The numbers a reminder is meant to move are quoted before it is built: rule 2 at 297 breaches over 483 traces, rule 3 at 458 over 2908, window since 2026-11-18, 61 sessions (measure/rules-compliance-reading.mjs through run_measure, 2026-11-30). A later window over the same rules text answers whether they fell. Rejected: asking the run whether it remembered the rule - a run that forgets is exactly the run that would answer yes.

## Decision 6. The reminder is a line, with a measured cost

One line per step, named in characters and bounded the way the reconciliation entry is bounded, so a reminder cannot become the thing that pushes the rules text out of the context it is meant to protect.