# Tasks

## 1. A script call that never parsed says what broke and what to do instead


- [ ] 1.1 A script call that never parsed says what broke and what to do instead
  Verify: A test hands the result boundary a codemode answer that failed to parse and reads back one added line naming the shape that broke and the file-and-path form that avoids it; the same boundary leaves an answer that ran and faulted, or one that succeeded, exactly as it came.
- [ ] 1.2 The workflow tools read an action's arguments from one place, and a refusal names the shape
  Verify: A test calls a workflow reading tool with the action's own arguments beside the action and with the same arguments under an arguments object and gets the same answer both ways; a test plants a call whose action or argument is unknown and reads a refusal that quotes the accepted shape in a form the next call can copy.
- [ ] 1.3 Both failure classes are re-counted over a record that carries the mechanisms
  Verify: measure/wrapper-call-scan.py --json answers a session record with the two class counts, and a test over two planted records - one where the parse answer carries the added line, one where it does not - is red when the counts are not named beside each record.