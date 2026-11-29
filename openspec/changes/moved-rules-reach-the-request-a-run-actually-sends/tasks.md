# Tasks

## 1. The live reading answers whether a rule moved mid-run reaches the instructions of the request the run sends next


- [ ] 1.1 The live reading answers whether a rule moved mid-run reaches the instructions of the request the run sends next
  Verify: Measure row, not a test: it quotes the numbers the reading printed - the request count, how many requests carried the moved text as instructions and how many only in the conversation, and what the model named. What fails if it is wrong: nothing in the tree fails, which is why the reading is kept as a standing measure and its numbers are quoted here.
- [ ] 1.2 The line the rewrite writes names the instruction part it changed and says the moved text stands there after the change
  Verify: Red first: a guard case runs a session whose rules file moves mid-run and asserts the rewrite line names the instruction text before and after the rewrite and states whether the moved text stands in it - it fails today, where the line gives only the length of the fresh rules text and the part it touched. Green: the case passes and the standing suite is unchanged.
- [ ] 1.3 What the capability holds is written in its own words rather than left as a placeholder
  Verify: The capability file opens with a Purpose that names what it covers; if it still reads as a placeholder, the row is not closed.