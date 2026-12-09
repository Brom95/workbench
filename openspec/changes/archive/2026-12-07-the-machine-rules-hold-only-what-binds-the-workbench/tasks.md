# Tasks

## 1. Name the old lines for retirement

- [x] 1.1 Add the six long catalog lines and the bridge-English line to `rules/retired-rule-lines.md`, each with the `> ` prefix, copied byte-for-byte from the current list and the live `~/.pi/agent/MACHINE_RULES.md`; verify the installer's `retired_rule_lines()` reads seven lines and each matches a standing line of the live text (`grep -Fxq`).
  Measured 2026-12-07: rules/retired-rule-lines.md holds 18 '> ' lines (grep -c). The seven new lines - the six long catalog lines and the bridge-English line - each match a standing line of the live ~/.pi/agent/MACHINE_RULES.md by grep -Fxq: 7 MATCH, 0 NOMATCH. Header count updated Eleven to Eighteen with the reason named.

## 2. Shorten the catalog

- [x] 2.1 Shorten the six catalog lines of `rules/skill-and-tool-rules.md` to the catalog shape - situation, the one entry skill by its full path, the act the run owes - dropping the retelling of each skill's body; verify `bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs` passes and the list holds six short lines each naming its skill by full path.
  Measured 2026-12-07: The six catalog lines of rules/skill-and-tool-rules.md replaced with the short catalog shape (situation, full skill path, act). bun test --timeout 30000 units/workbench/route-lines-name-the-duty.test.mjs: 2 pass 0 fail. The catalogue section holds six lines totalling 1152 bytes.

## 3. Replace the lines in the live text

- [x] 3.1 Run `install-extension.sh` against the agent home; verify the live `~/.pi/agent/MACHINE_RULES.md` holds the six short lines, the bridge-English line is gone, and `wc -c` reads about 1200 (down from 2760).
  Measured 2026-12-07: After install-extension.sh, the live ~/.pi/agent/MACHINE_RULES.md is 1152 bytes (from 2760), holds exactly the six short catalog lines (grep -c '^- ' = 6), the bridge-English line is gone (grep -c = 0), and --check reports 'rules: 0 missing, 0 retired lines still standing'. The first pass left the last matching line standing: the installer's retire_rule_lines cannot remove a line that would empty the file, because grep -Fxv exits 1 on empty output and breaks the && chain. A second pass retired it. That installer defect predates this change and is reported to the reader separately.

## Workflow follow-up

- Archive the change after every row is closed with its evidence.
- Verify the archived result.
