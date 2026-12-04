# Design

## 1. Both composed copies of the duty line go, not only the closing section

`RULES_REMINDER_LINE` closes each marked rules block (`kernel.js`:1291-1294, two blocks) and `RULES_CHECK_LINE` closes the prompt (`kernel.js`:1620). The archived change `2026-12-03-the-rules-reminder-stops-interrupting-tool-results` already took the copies that rode tool results and reader messages and left these two; leaving one line standing per request is what this change removes. Rejected: keeping the closing section as the single reminder - the machine already names the rule inside the answer of the step a rule governs, and a line in every request is paid by requests where no rule is at stake.

## 2. The step-level reminder is the carriage this removal leans on

`stepReminderOf` (`kernel.js`:656) with `STEP_REMINDER_MARK`, wired at `index.ts`:2405, carries the rule number, the action shape, what the step owes and the call that pays it, inside the answer of the step that performs the action. It stands untouched and unrenamed; `rules-reach-a-running-session` requirement «A reminder reaches the run at the step the rule governs, and stops nothing» is not in this change's delta.

## 3. One notice, composed from the catalog the mode message already carries

`TOOL_CATALOG` (`index.ts`:3908-3960) already names the shell work each tool takes over, for this unit's tools and another extension's alike. The guard matches the step's command against those rows, keeps only the tools this process reports (`deps.sessionToolInventory`, registered and declared alike), and composes the line with `catalogShape` so no argument line is written by hand - the rule `agent-tool-review` already holds («A pointer names only tools the session's own surface carries»). Rejected: a second verb-to-tool table beside the catalog - it drifts from the catalog and no check covers it.

## 4. Python is named when the shell step runs python, and for nothing else

The reader's word of 2026-12-04: «про питон говорим, когда его вызывают из bash». The trigger is the program the step runs (`python`, `python3`), not the file it touches. His word of 2026-12-02 stays in force: «bash для листинга директории подходит больше питона», so the notice never sends listing or directory work to the `python` tool.

## 5. The name-versus-shape choice moves into the catalog row

The comment at `index.ts`:5746-5748 records a measured failure: naming `ast_grep_search` for a symbol was wrong - three calls ended on Go method patterns the tool never matches. That decision belongs to the code-pattern row of the catalog, where the work is described, and not to the guard that reads commands.

## 6. The shell step is one named shape, and `bash` is not hidden

Five places compare `event.toolName` with `"bash"` today. They read one list instead. The reader's word of 2026-12-04 rules out hiding: «не прятать буквально, пусть тоже будет, просто shell мы дадим рядом с read» - so no `setActiveTools` act stands in this change, and the `setActiveTools` fallback this unit already logs when the harness answers none (`index.ts`:4269, :4287) is not leaned on.

## 7. What the next change carries, recorded here so it is not re-derived

`shell` as this repository's own tool: `commands: string[]`; linux (mac through `/bin/bash`) with the Windows dispatch to `cmd` / `powershell` designed in but not tested; the tool runs relative to the project's working directory; it is given beside `read`, with `bash` left callable. Rejected here, not on its merits: folding it into this change would make the first rows rewrite the guards twice - once for the notice and once for a tool that does not exist yet.

## 8. Tests move with what they hold; no absence tests

The reader's word of 2026-12-04: «только там, где удаляешь функционал, удаляй тесты, а не пиши тесты на отсутствие функционала». The assertion at `rules-stand-in-every-request.test.mjs`:91 and the pair at :134-135 are taken out with the machinery they hold; the file keeps the carriage assertions it shares with them. The sentence itself goes into `skills/working-with-code/SKILL.md` under «What a test is held to» - it is a step of a procedure, and `place-the-instruction` keeps it out of both rules texts.

## 9. No before-and-after measurement

The reader's word of 2026-12-04: «без замеров, это долго и ненужно». No A/B over sessions is run for the removed line or the added notice. What a row closes with is the check the repository already runs - the red-first test named with what it printed - plus the file read back.
