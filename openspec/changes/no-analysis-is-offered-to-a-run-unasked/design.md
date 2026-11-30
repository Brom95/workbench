# Design

## 1. The offer is removed, not shortened

The offer block is 8 lines and 1 918 characters as this session received it. A shorter notice - "a change was archived, an analysis is possible" - still names work at the boundary and still reaches every run that archives. The reader's word of 2026-11-30 is that nothing is offered to the agent automatically, so `sessionAnalysisOffer` and its call go rather than being trimmed.

Rejected: keeping the offer behind a smaller wording. It would keep the sentence that makes the reading "open work here, not something to be asked for", which is the part his word stops.

## 2. The fact of the archive stays in the machine's own log

`sessionAnalysisOffer` writes one log line today. That line stays where the archive boundary is recorded (the journal), so a later reading can still answer which runs archived a change - `measure/skill-offer-and-use.mjs` and `measure/reminder-before-after.mjs` read records and logs, not the offer block. What goes is the copy of that fact handed to the session as an instruction.

Rejected: dropping the boundary record too. The readings that count offers, opens and reminders would lose the ground they compare.

## 3. No kernel-driven question to the reader in this change

His word permits an automatic question and forbids an automatic offer to the agent. It does not order a question. Two further facts keep this out of the change: the question route is not this extension's - the workbench registers 15 tools (openspec_read, openspec_close, openspec_write, openspec_work, openspec_change, openspec_installed, openspec_update, openspec_project, agent_files, python, bg_start, bg_status, bg_take, bg_stop, run_measure) and none of them sends anything to the reader - and a message at every archive would be a new automatic appeal, which is the class of thing he has just stopped. The option is named and waits for his word.

## 4. The method of an analysis is untouched

The skill file `skills/session-harness-analysis/SKILL.md` and the rule that an analysis is worked through it stay. Only the automatic hand-over at the boundary goes, so an analysis he asks for is run the same way as before. The skill's own text names the reader's word for everything larger than a proposal, which is what the boundary already said in words.

## 5. The tests move from presence to absence in the files that hold them

`units/workbench/archive-offers-analysis.test.mjs` asserts today that an archive hands an offer (line 102), that exactly one offer is handed (line 124) and that it names the skill (line 134); `analysis-skill.test.mjs` reads the skill file. New assertions about the absence belong in the same file, next to the archive ground they were built on, rather than in a new file the next reader has to find.
