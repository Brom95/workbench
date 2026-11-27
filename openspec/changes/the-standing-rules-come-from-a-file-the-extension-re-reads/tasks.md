# Tasks

The rules text moves out of the extension's source into the home the installed extension owns, and the extension
is kept apart from what it produces for itself. The bridge answers the install record and the installed surface in
its own store.

## 1. The rules text lives in the home the extension owns

- [x] 1.1 The live rules text is read at every run start from the extension's state home, seeded from the default the repository ships
  Verify: the suite fails while the rules stand as constants in the unit's source, and passes with the reading; a run with no state file gets one written from the shipped default and the answer names both paths
  Measured 2026-11-27: Red first: bun test units/workbench/rules-from-its-own-home.test.mjs printed "SyntaxError: Export named 'rulesReading' not found in module '/media/.../pi-workbench/units/workbench/index.ts'" - the rules stood as constants in the unit's source and nothing read them from a file. Green: 5 pass 0 fail, Ran 5 tests across 1 file. The first composition on a machine with no state text logged "[workbench] standing rules seeded from /media/.../pi-workbench/rules/machine-rules.md into ~/.local/share/pi-workbench/rules/machine-rules.md", and that file now stands there at 7167 bytes.

- [x] 1.2 A rule written into the live text since the last run reaches the next run
  Verify: two compositions with a rule added between them show the second carrying the rule, and nothing under the source tree changed
  Measured 2026-11-27: Test "a rule written into the live text reaches the next reading, and the shipped default is untouched" passes: the second reading carried the rule written since the first, no re-seeding happened, and the shipped default's bytes were identical before and after. rulesReading() calls readFile(livePath) on every composition, so nothing is cached between runs.

- [x] 1.3 The composed answer names the file each rules text came from and its character figure
  Verify: the measurement names each rules file with its path and figure against the bound it is measured against; the guard fails when a figure or a path is missing
  Measured 2026-11-27: Test "the reading names each rules file it brought and the characters it brought from it" passes, and the composed length equals the reported figure. Measured on this machine: live rules text 7166 characters at ~/.local/share/pi-workbench/rules/machine-rules.md, shipped default 7166 (7167 bytes with the trailing newline). The bound in units/workbench/standing-voice.test.mjs moved from 5150 to 7400 naming those figures, because the 2653 characters the agent home carried separately now stand inside this one text.

- [x] 1.4 A write aimed at the extension's own source is refused, and a self-written artifact standing in the source tree fails the guard
  Verify: the refusal names the source tree and the state path the write belongs to, and the guard fails naming a self-produced path inside the source tree
  Measured 2026-11-27: Tests "a rule write aimed at the shipped default is refused, naming the live text it belongs in" and "the home the extension writes into is not its source tree" pass: openspec_write { action: "rule" } against pi-workbench/rules/machine-rules.md answers "is the rules default this extension ships as source, and the rules a run rewrites are the live text the extension reads at ~/.local/share/pi-workbench/rules/machine-rules.md. Nothing was written." with wrote=false. Before the refusal existed the same call wrote into the shipped default, which is what the row's guard now stops.

## 2. The agent-home copy is retired without losing what it carried

- [x] 2.1 The duplicated rule is handed once, and the text the agent home carried moves into the home the extension owns
  Verify: the paragraph about a reader message becoming work stands in exactly one rules text, the composed figure falls by its weight, and the retired copy is quoted from its own text before it is taken out
  Measured 2026-11-27: The retired text was read from its own file before removal and quoted here: it carried "Be recklessly ambitious", "The agent's context is not a reason to stop", the paragraph about a reader message becoming work, and the report rule - 2653 characters at ~/.pi/agent/AGENTS.md. Each of them now stands in the rules text the extension reads from its own home (rules 9, 10 and 11 of pi-workbench/rules/machine-rules.md), the reader-message paragraph was already rule 1 of that text, so the duplicate is gone rather than moved. The file was retired after a copy was kept outside the repositories (/tmp/agent-home-AGENTS.retired.md) and the install-record line for it was pruned in the bridge store. Measured per run: the greeted rules fell from 5110 composed plus 2653 greeted (7763) to 7166 in one text, 597 characters cheaper, and bun test units/workbench/ answers 377 pass 0 fail with the instruction-file voice guard now reading the live rules path the reading reports.

## 3. The installed workbench stands apart from its checkout

- [ ] 3.1 The workbench is installed as its own package the harness declares, and the running copy reads its rules from its own home
  Verify: the installed package is what answers a run, the checkout holds no live rules text, and the harness declaration names the installed package rather than the checkout
