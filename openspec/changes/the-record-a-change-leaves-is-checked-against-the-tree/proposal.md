## Why

Reading the record of an archived change against the repository it describes found two claims the tree does not answer.

1. A closed row states: "Work ran in pibot against commit 66d33a5 (the tree this change starts from)". In that repository
   `git cat-file -t 66d33a5` answers `fatal: Not a valid object name 66d33a5`, `git log --all --oneline` names it 0 times, and
   `git reflog --all` names it nowhere. The tree that change actually starts from is 02d8a44, which `git worktree list` shows
   registered at `/tmp/pibot-base-02d8a44`. The rows closed later in the same change quote 02d8a44 correctly, so the record is
   internally inconsistent and its first measurement cannot be re-run by the next review.
2. The same change records decision 4 as "a published value stands until it is restated, cleared, or a new run starts", and the
   code carries a method whose comment states that a run start calls it. `grep -rn ClearPublishedStatus .` over that repository
   answers 2 lines - the comment and the definition - and no caller. The decision had no row, so no row was open to notice that
   nothing carried it. A separate change in the pibot store (a-published-status-does-not-outlive-its-run, 2026-11-29) closed
   the gap with a red case read failing before the call was wired.

## What Changes

- A closed row that quotes a commit id is checked against the repository it names: the answer reads the id back with the
  repository own command, and an id it cannot resolve is named in the answer as unreadable rather than kept as evidence.
- The archive reading names a numbered design decision that no task row of that change names, so a decision the code was never
  asked to carry stops being invisible at the moment the change is filed.
- No new tool is added to the session: both checks stand on the reading of a change that already exists in the tool surface.

## Capabilities

To be stated by the rows this change will carry: the evidence a row closes with is readable from the repository it names, and an
archived change is read for decisions its rows never carried.

## Impact

`units/workbench` (the read and close paths and their tests). No change to what the reader sees in a chat.