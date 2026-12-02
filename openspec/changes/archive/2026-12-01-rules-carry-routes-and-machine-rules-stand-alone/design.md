# Design

## Context

See proposal.md - Why. Three facts shape the approach. The rules block today is composed once into the forced prompt and appended again by the request guard (`payloadWithRules` in `units/workbench/kernel.js`): 9658 to 14712 characters per request. `searchTools`, `describeTool` and `ALL_TOOLS` are globals pi's codemode hands the script (pi-coding-agent `docs/codemode.md` lines 31-33, read in this explore); an extension cannot re-cut them, it can only add a tool of its own and name that tool in the standing text. And the tools other extensions register are already read by this machine: `modeNoticeText` composes its counts from `reading.foreign` and `deps.sessionToolInventory()` - a run was told "20 registered by other extensions, 12 of them declared" on 2026-12-01.

## Goals / Non-Goals

**Goals:**
- Two watched texts, each re-read on change and re-injected at every request, each bounded by its own figure.
- The reader's text carries his skills and routes only; the machine text carries what a run cannot read a skill without.
- One named finding answer replacing the catalog, and one reading of the foreign tool surface that offers him a rule rather than writing one.

**Non-Goals:**
- No skill bodies are carried into a run, and no situation is computed for a skill - the word of 2026-11-30 stands.
- No new measure is written here; `measure/rules-length-budget.mjs` and `measure/skill-offer-and-use.mjs` are moved to the new shape.
- The rules-writing tool itself is not built here - `the-rule-the-readers-word-is-written-by-its-own-tool` owns it.
- The reader's own file is not rewritten by this change's code at run time: splitting it is the installer's act and his.

## Decisions

1. **Two watched texts, not one file with a marked part.** `rulesReading` is keyed by path, so a second reading beside the first costs a second stamp and nothing else; the mark keeps naming the file and the moment it was read. Rejected: a marked machine section inside `RULES.md` - it leaves the reader's file holding machine text and re-opens the 2026-11-29 case of a rule written where nothing reads it.
2. **`~/.pi/agent/MACHINE_RULES.md` at the top level of the agent home.** His word named the place. `secondRulesTexts` is rewritten from "name any second rules text" to "name the two the machine reads, and any third one". Rejected: a subdirectory - it would keep the old requirement whole and leave the machine reading two paths under different rules.
3. **What the machine text holds: the minimum to work with, plus the names a skill assumes.** A route line is unreadable unless the run knows what a skill is, that a route names one file it opens, and what OpenSpec words - change, row, Verify, evidence - name. Those base lines stand in the machine text; the situation rules do not.
4. **Routes carry no body, and entry skills cascade.** The machine text names entry skills with their file paths; an entry skill's own text names the skills under it. Rejected: naming every skill from the rules text - today's list is 11 names with paths composed by `standing-prompt.js`, and `measure/skill-offer-and-use.mjs` already prices that offer.
5. **One finding answer, built by the workbench.** A tool of the workbench takes a query and answers exactly one tool with its arguments and action words, or says no tool fits and names `bash`. It is declared to the session the way `symbol_search` and `ast_grep_search` are declared today (`CODE_PATTERN_TOOLS`). Rejected: `searchTools(query, { limit: 1 })` followed by `describeTool` - two answers where one is asked for; rejected: patching pi's globals - an extension is handed no handle on them.
6. **The catalog goes, the bound moves with it.** `modeNoticeText` keeps the mode line, the counts and the withdrawn-call sentence; the catalog lines and the price paragraphs stop being composed. The bound in `mode-notice-catalog.test.mjs` is restated with the measured figure the row prints, which settles the open row 1.1 of `the-rules-reminder-and-the-mode-notice-name-their-ground` in this change's favour - the cut, not a raised ceiling.
7. **Each text carries one block, and the guard patches in place.** The composed prompt carries the machine block and the reader's text once each; `payloadWithRules` replaces a marked block it finds and stops appending a copy when one stands - today that copy is 5054 characters per request.
8. **The foreign-tool reading reads the inventory the machine already reads.** No new surface scan: the same process reading that composes the mode-notice counts gives the foreign names, their arguments and their declared state. The offer it produces is one rule sentence handed to him, never a write - a rule reaching a rules text is the rules tool's act and his word.
9. **The classification between the two texts belongs to the rules tool, and this change gives it the two texts.** `the-rule-the-readers-word-is-written-by-its-own-tool` (3 open rows, `agent_rules`) states the choice - a rule naming a workbench tool, a workbench skill or a workbench mechanism goes to the machine text, a rule about how he wants to be worked with goes to his text - and the `rule: skill` form it writes. This change owns what that choice needs: the two watched texts and the guard that refuses a third. Rejected: carrying the classification here as well - two changes would then write one requirement of `reader-instruction-routing`, and the archive would decide which text survives.
10. **Order stated rather than guessed.** This change lands first: the split it states is what the rules tool chooses between, and the row that adds the choice to `agent_rules` is recorded as standing on this change.

## Risks / Trade-offs

- [A machine rule is written into the reader's text, or the reverse] -> the rules tool names which text a rule belongs to and the fact it rested on, and `secondRulesTexts` refuses a third text in the same place.
- [The finding answer picks a wrong single tool] -> its answer carries the ranking it chose and the alternative it passed over, and `bash` stays the named fallback rather than a guess.
- [A new tool description re-enters the surface budget the machine already measures] -> the tools are declared rather than deferred, and the catalog cut is quoted against the bound in the same row that adds them.
- [Splitting the live text loses a rule] -> the split is one written act with the 19 current lines counted before and after (`grep -c '^- '`), and the standing-count guard reads both files.
- [The foreign-tool offer names a tool that only looks useful] -> the offer names the run's own trace it read (the shell call it could have answered), and no rule is written without his word.
- [Two changes touch one tool] -> the split is stated in both proposals: this change owns the texts, the other owns the write; the row that needs both is blocked until this change archives.
