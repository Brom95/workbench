# Tasks

## 1. The discovery door reads a question in the reader's own script

- [x] 1.1 Red first: the guard over the finding answer holds a Cyrillic question - «отправить файл читателю через telegram» ranks the file-delivery tool, and a pure no-match Cyrillic question is answered with the no-tool line naming bash, not with the refusal that no work was named.
  Measured 2026-12-18: bun test --timeout 30000 units/workbench/finding-answer-reads-cyrillic.test.mjs run before any implementation: 1 pass, 2 fail - «отправить файл читателю через telegram» ranked no tool (AssertionError: the answer ranked no tool for a question carrying a tool word in Latin script inside Cyrillic), and «как привить саженцы яблони к подвою в Сибири» was refused with «the finding answer takes a question naming the work asked; this one names none, and nothing is guessed»; the regression guard for a question with no rankable term stands green.
- [x] 1.2 The cut becomes script-agnostic: one shared terms reading over letters and digits of every script at the four query sites of index.ts and in the tokenizer of discovery.ts, the English ranking unchanged.
  Measured 2026-12-18: wordsOf added in units/workbench/index.ts over /[^\p{L}\p{N}]+/u and used at the four query sites; discovery.ts tokenize carries the same cut. bun test finding-answer-reads-cyrillic.test.mjs: 3 pass 0 fail; the four existing finding guards (finding-answer-names-one-tool, finding-answer-names-a-skill, catalog-names-its-tools, finding-reaches-every-reported-tool-by-its-name): 26 pass 0 fail; the whole unit suite bun test units/workbench: 699 pass 0 fail across 111 files.

## 2. The script door names its globals and its bounds

- [x] 2.1 Red first: a guard over the composed call-shape part holds the four new facts - the globals a script holds with the store/load pair, the bounds @options carries with their defaults and the cut a long output takes, what a failed script leaves behind, and the memory bound with no script inside a script.
  Measured 2026-12-18: bun test --timeout 30000 units/workbench/script-door-names-its-globals.test.mjs written before any implementation: 0 pass, 4 fail - each failure names the sentence the composed part could not carry (the globals, the bounds and the temp file, the failed script's partial output, the memory bound).
- [x] 2.2 The four lines join CALL_SHAPE_LINES and the call-span guard still reads the nine spans it reads today, a global being no tools. span.
  Measured 2026-12-18: Four blocks joined CALL_SHAPE_LINES in units/workbench/standing-prompt.js - the globals, the failed-script sentence, the @options bounds and the memory bound. bun test script-door-names-its-globals + standing-prompt-carries-call-shape + script-door-description + call-shape-stands-once + prompt-is-ours: 25 pass 0 fail, the call-span guard still reading the nine spans it read before.

## 3. The research procedure runs what it judges

- [x] 3.1 The research skill gains the live-run step: a judgement of how a tool or a code path behaves rests on the tool run, in the language the reader writes in, before the judgement is delivered; the body stays under the 8000-character bound.
  Measured 2026-12-18: Step 6 «Run what the judgement is about» added to skills/research-and-analysis/SKILL.md - the declaration states intent, the judgement of behaviour rests on the run, the reader's own language when his use turns on it, and an unread reading is delivered as intent; steps renumbered 7-9. Body measured at 4830 characters, under the 8000 bound: bun test entry-skill-body-bound.test.mjs -> 2 pass 0 fail.
- [x] 3.2 The research rule line of rules/skill-and-tool-rules.md carries the clause, and the route, call-shape and stand-up guards stay green.
  Measured 2026-12-18: The research rule line of rules/skill-and-tool-rules.md now ends «…and a judgement of how a tool behaves rests on the tool run, not on its declaration alone.»; bun test call-shape-stands-once + code-rules-stand-in-one-route + init-checks-the-skills-the-rules-name + rules-text-is-bounded -> 14 pass 0 fail.

## 4. The installed copy carries both fixes

- [x] 4.1 The installer runs, the machine rules text and the installed skill at the agent home are read back carrying the fix, and the live Cyrillic ranking is measured against the installed copy in a session started after it - the restart is the reader's word, not the run's.
  Measured 2026-12-18: install-extension.sh --force: exit 0 - skills installed from this checkout, rules 1 added / 4 already standing, declaration already naming the package. Read-backs: the amended research line stands once in /home/brom/.pi/agent/MACHINE_RULES.md (the superseded line the installer cannot rewrite was removed by hand), and the installed SKILL.md carries step 6 «Run what the judgement is about». Live measurement on the installed copy, bun /tmp/installed-copy-check.mjs importing the installed units: «отправить файл через telegram» -> send_file ranked first, a pure Cyrillic question -> noFit with no refusal. The running session keeps its start-time code; a session started after this install loads the new bytes.
