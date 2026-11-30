# Tasks

## 1. The doors refuse ground they cannot name, and a call is applied whole


- [ ] 1.1 The recording door resolves the store it is given before it reads or writes
  Verify: A test hands the recording door a store named as a directory path and gets a refusal naming the store ids the machine knows and saying nothing was read or written, with no directory created under any store; the same call naming a registered store id writes and answers from that store's files. Red first at the commit the change starts from.
- [ ] 1.2 A row, note or status answer names the store its files came from
  Verify: A test asks for the status of a change that stands in no store and gets an answer naming the stores it looked into and no counts of rows that do not exist; a test over a change that does stand gets the store path beside the counts. Red first.
- [ ] 1.3 An edit call is checked whole before any of its edits is committed
  Verify: A planted file with one unique anchor and one ambiguous anchor comes back unchanged and the refusal names the ambiguous anchor and the read to make; a planted file whose anchors are all unique and present has every edit applied in one call. Red first.
- [ ] 1.4 The bound a step is given and the cut it answers as are named where the run plans the step
  Verify: The composed run-start text names the bound read from the machine's own setting and says a step the bound stopped answers as cut and what to do with it; the text is checked against the setting rather than against a remembered phrase.
