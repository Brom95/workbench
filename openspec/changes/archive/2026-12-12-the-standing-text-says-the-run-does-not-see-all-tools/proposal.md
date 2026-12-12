## Why

The reader saw a run refuse an internet search because it did not search for the tool (word of the reader,
2026-12-12). The standing text a run is greeted with names the finding route - `await tools.find_tool({ query })` -
and says any piece of work goes through that finding answer first, but it nowhere tells the run that the tools the
session was shown are not all the tools the machine carries. The run reads absence from its own declared list as
absence of the tool, and refuses the work instead of searching.

## What changes

One sentence is added to the call-shape part of the standing text (`units/workbench/standing-prompt.js`,
`CALL_SHAPE_LINES`), beside the finding-route line: the tools the session was shown are not all the tools the
machine carries, and a tool missing from the session's list is not a tool the machine does not carry - the finding
answer is asked for it before any refusal or substituted call stands.

## What does not change

The rules texts gain no copy: the calling line stands in the composed text by the recorded decision
(`the-standing-prompt-carries-the-call-shape-when-codemode-stands`, `rules/retired-rule-lines.md`), and
`units/workbench/standing-routes-composed.test.mjs` holds the checkout's rule list free of calling lines. No skill
body carries the situation, so no body moves either.