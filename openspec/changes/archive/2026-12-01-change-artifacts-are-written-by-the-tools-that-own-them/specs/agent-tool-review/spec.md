## REMOVED Requirements

### Requirement: A change to the rules text is noticed while a session runs

**Reason**: the reader's word of 2026-12-01 - «Мы отменяем надзор и измерения и советы», taken again as «И здесь
тоже» and «Широко» - cancels the oversight this requirement stands on. The extension no longer watches the home of
the live rules text for the life of a session: a rules file that changed outside the session is met at the next
composition, and nothing is noticed mid-session on the strength of a file watch.

**Migration**: the two duties the requirement also carried stand under other capabilities and keep their code.
A rule the session wrote with its own tool call is still rewritten into the request about to leave and is still
handed to that run once at the settle boundary - `A comment about how the agent should behave reaches the one rules
file in the same run` in this capability, and `A rule that moved while a session runs is handed to that session as
its own text` in `rules-reach-a-running-session`. The standing text is still read once and held for the session,
which `rules-reach-a-running-session` covers. What is withdrawn with this requirement: `openRulesWatch` and
`closeRulesWatch` with the `session_start` and `session_shutdown` handlers that stood on them, the `watchHome`
seam of the dependency record and its `watch` import (all in `units/workbench/index.ts`), and the guard
`units/workbench/rules-watched-not-re-read.test.mjs`.
