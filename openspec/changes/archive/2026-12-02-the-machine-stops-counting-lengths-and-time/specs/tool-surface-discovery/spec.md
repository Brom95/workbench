## REMOVED Requirements

### Requirement: The withdrawn-call sentence names the state it measured
**Reason**: The requirement's second half is the tool counts of the running process - "from the same reading that produces its tool counts" and "Those counts MUST be read after any change to the declared set". The reader's word of 2026-12-01 («Мы отказываемся от подсчётов», «Мы перестаём всё измерять») cancels the counting a run is greeted with, and the mode notice stops carrying those counts. The half that names which state was measured is kept, restated below without the counts.
**Migration**: "The withdrawn-call sentence states the state without the session's tool counts", added by this change, keeps the state and the reading of the declared set.

## ADDED Requirements

### Requirement: The withdrawn-call sentence states the state without the session's tool counts

The run-start text MUST state which state it measured - the call declared and taken out, the call declared while the harness answers no call to change the set, the call not declared at all, or the call kept by the measurement switch - and MUST say, from the declared set of that session, whether it names the call. It SHALL NOT carry counts of the tools the process reports and SHALL NOT start a reading of the session's own surface to answer.

#### Scenario: The sentence is composed after a change to the declared set

- **WHEN** the run-start text is composed after a change to the declared set
- **THEN** the sentence names which state was measured and whether the declared tools name the call, and carries no tool counts beside it
