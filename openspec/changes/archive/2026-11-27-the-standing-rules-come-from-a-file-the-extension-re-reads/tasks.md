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

- [x] 3.1 The workbench is installed as its own package the harness declares, and the running copy reads its rules from its own home
  Verify: the installed package is what answers a run, the checkout holds no live rules text, and the harness declaration names the installed package rather than the checkout
  Measured 2026-11-27: Red first, in the words the runs printed: bun test units/workbench/installed-package.test.mjs answered 0 pass 3 fail with ENOENT on ~/.pi/agent/packages/pi-workbench/package.json, and bun test installer.test.mjs answered 0 pass 4 fail before install-extension.sh existed. Green: installer.test.mjs 4 pass 0 fail, including the test that imports the installed copy and registers its tools. Applied to this machine, the installer printed "installed ~/.pi/agent/packages/pi-workbench/... (from /media/.../pi-workbench/...)" and "declaration: removed <workspace>/pibot_project/pi-workbench (the harness now loads the installed package instead)"; pi list now names packages/pibot-agent, packages/pi-translator and packages/pi-workbench and no checkout path, and the checkout's live rules text stays outside the checkout at ~/.local/share/pi-workbench/rules/machine-rules.md. Loading the installed copy as pi loads it answers: factory function, 10 tools, rules reading 7166 characters from that live file.

- [x] 3.2 The surface a run is told about names only the units of the extension that composes it
  Verify: the suite fails while a foreign extension's installed package is swept into this repository's own counts, and passes with its units named as another extension's; the composed surface line names no directory of the foreign package
  Measured 2026-11-27: Red first: bun test units/workbench/surface-owns-its-own-units.test.mjs failed while the reading swept another extension's installed package into this repository's units, and the change exposed four guards that had been written against the widened reading (the counts naming every declared unit). Green: extensionDirs() now takes a record line or a declared package only when its installed path or its recorded source stands under the root of the extension that composes the reading (the package or checkout the loaded unit stands in), so the bridge and translator packages are named as another extension's. bun test over the whole repository answers 454 pass 0 fail across 45 files, and the mode-message bound of 3700 characters holds again because the surface line names one unit directory instead of three.