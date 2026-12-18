# The repositories hold no Russian outside data under test

## Why

The reader's word of 2026-12-18: Russian leaves the repositories. Measured the same day over tracked text files
(git grep -IlP for Cyrillic): pi-workbench holds 189 such files - 38 outside openspec/changes/archive (32 under
units/workbench, 3 in the installer set, rules/skill-and-tool-rules.md, skills/place-the-instruction/SKILL.md,
CHANGELOG.md), 1 active openspec spec, and 150 in the archive; pibot holds 455 - 97 outside archive and scratch
(86 under internal/, 7 under tools/, 4 under analyses/), 286 in the archive and 11 in scratch/.

The Russian in these files is quotes of the reader's own words kept in comments and records, fixtures written in
his language, and - in pibot - Russian strings that are the data a test weighs. The repository's language is
English; his words travel as translation with the source named, and his language stands as data only where a test
or a runtime message weighs it.

## What Changes

- A guard reads the tracked text files of the repository and fails on any Cyrillic outside the named exceptions -
  the files whose Russian is data under test, listed by name in the guard itself.
- The quotes of the reader's words in comments, rules, skills, tests and change records are rewritten as English
  renderings; the fixture of the finding door's Cyrillic ranking builds its strings from code points, on the
  reader's word of 2026-12-18, so the guard needs no exception in this repository.
- The archive of changes and the scratch directory stand as they are: the archive records his words as he wrote
  them, and rewriting a record of what he said would falsify it; scratch is working ground, not the repository's
  text. The pibot counterpart of this change carries the same boundary.
