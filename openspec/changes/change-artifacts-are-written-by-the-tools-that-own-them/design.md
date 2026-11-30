# Design

## What the explore step read

- The two damages, read from the tree and the history rather than remembered: the emptied `tasks.md` of
  `rules-are-complied-with-and-reconciled-at-every-boundary` (0 bytes, raised with `git checkout`), and the same
  change's `specs/run-behaviour-measure/spec.md`, whose section heading and first requirement text vanished and
  which was restored from `HEAD~1` before being rebuilt.
- Each damage followed the same move: a text-replacement whose old text was assembled from a read taken at a guessed
  line offset, and no read-back after the write.
- Beyond the checkout: structure checks for markdown artifacts run through a commit hook (`markdownlint`-style) are
  ordinary practice, and a review tool for agent-written diffs (SergeyTeplyakov/Self-Review) exists because agent
  edits outrun what a human reviews. Two of the four queries through the configured search engine returned results
  unrelated to the question; the engine and that outcome are named rather than hidden.

## Decisions

1. **The owner writes the artifact.** A file under `openspec/changes/` is written by the tool that owns change
   artifacts; a text-replacement tool pointed at that tree is refused. This is the rung that removes the cause
   rather than checking after it.
2. **Read back and check the shape anyway.** Non-empty, required headings present, no row or requirement lost compared
   with the file before the write. The check is cheap and it is what would have caught both damages at the moment
   they happened.
3. **History is the recovery, and the incident is reported.** A collapse is restored from the version the repository
   holds and reported with the file named, never re-typed from memory.
