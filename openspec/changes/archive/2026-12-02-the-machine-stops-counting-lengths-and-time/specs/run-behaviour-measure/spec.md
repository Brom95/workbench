## REMOVED Requirements

### Requirement: The machine measures what its runs do with tools
**Reason**: The reader's word of 2026-12-01 - «Мы отказываемся от подсчётов», «Мы перестаём всё измерять» - cancels the standing counting of a run's calls, of their durations, and of what the standing rules cost per request. This requirement is that standing measure, and `measure/session-scan.mjs` with its guard are removed by this change.
**Migration**: What stays is asked for rather than standing: "The machine counts the ways its calls come back failing" and "The rules a run worked under are answered against what the run did" keep their readings, answered where a checklist row's Verify line or the reader's word names them, as "The rules reading is answered when it is asked for" states.
