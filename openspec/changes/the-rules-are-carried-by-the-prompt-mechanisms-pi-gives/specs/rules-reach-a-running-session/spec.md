## MODIFIED Requirements

### Requirement: The standing rules stand in every request the run sends

The workbench SHALL carry the rules text it holds in memory in the named rules section of the prompt pi rebuilds for each request, meeting a run with that section at its start, and SHALL NOT rely on a request arriving with the rules already in it. Rewriting an assembled request stands only as the guard for a request carrying no such section.

#### Scenario: A request carrying no rules section gets one

- **WHEN** a request the run sends carries a system text without the rules section
- **THEN** the held rules text is added to it and the journal line names the text as added

#### Scenario: A request carrying the section is rewritten with the held text

- **WHEN** a request carries the rules section
- **THEN** only that section changes, the rest of the system text stands as it was, and the line names the text as replaced

#### Scenario: A change refreshes what is held rather than the request path

- **WHEN** the rules file moves while a run is in flight
- **THEN** the held reading is the moved text, and the next request carries it without a second reading of the file

## ADDED Requirements

### Requirement: The rules block is checked at the named moments, not only at the start

The workbench SHALL look for its rules block in the context a run works in whenever the rules file moves, a compaction happens or fails, a session starts or is replaced, the session is moved through the tree, another handler returns a conversation with fewer messages, or a rule is written by this run's own tool call, and SHALL keep one comparison standing before every model call.

#### Scenario: The comparison that stands before every call reads no file

- **WHEN** a model call is about to be made and no named moment has fired since the last comparison
- **THEN** the held rules text was compared against the block standing in the context, and the rules file was not read for that comparison

#### Scenario: A block that vanished from the conversation is put back

- **WHEN** another handler returns a conversation with fewer messages than it was given and the rules block stood among the removed ones
- **THEN** the next request is met with the block standing again

### Requirement: A stale rules block is not kept to save a prompt cache

The workbench SHALL replace the rules block whenever the held rules text differs from it, and SHALL NOT choose between correctness and keeping the provider's prompt cache warm. When the rules text has moved since the last cache-warming answer, the workbench SHALL answer that decision so the out-of-date prompt is not kept warm.

#### Scenario: A changed rules text invalidates the cache and that is accepted

- **WHEN** the held rules text differs from the block standing in the context
- **THEN** the block is replaced and nothing is done to keep the previous text warm

#### Scenario: A warming decision about a prompt whose rules moved is answered

- **WHEN** a cache-warming decision arrives and the held rules text has moved since the last answer
- **THEN** the answer stops the warming of that prompt instead of preserving the out-of-date text

### Requirement: The rules block survives compaction with its origin named

The workbench SHALL write the compaction summary of its own when a compaction happens, carrying the current marked rules block inside it and naming the rules file and the moment that text was read, and it SHALL carry forward the summary of the compaction before this one. When the summary came from pi rather than from the extension, the workbench SHALL put the marked block back as its own entry.

#### Scenario: The extension's summary carries the block and the earlier summary

- **WHEN** a compaction runs and the extension supplies the summary
- **THEN** the summary holds the marked rules block with the file it was read from and the moment of that reading, and the summary written by the previous compaction stands in it too

#### Scenario: A summary written by pi is followed by the block

- **WHEN** a compaction finishes with a summary the extension did not write
- **THEN** the marked rules block is put back as its own entry

### Requirement: The check says what it looked at

The workbench SHALL count, for its rules check, the requests it examined, the requests where it added or replaced the block, and the requests where the block already stood right, and SHALL write those counts where a later run can read them.

#### Scenario: Silence is not an answer

- **WHEN** requests were examined and nothing had to be changed
- **THEN** the counts say how many were examined and how many already stood right

#### Scenario: A rewrite is counted beside being logged

- **WHEN** the block was added to or replaced in a request
- **THEN** that request is counted as rewritten, in the same window as the examined count
