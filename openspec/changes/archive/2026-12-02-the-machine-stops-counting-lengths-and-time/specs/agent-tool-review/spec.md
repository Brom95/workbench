## MODIFIED Requirements

### Requirement: The rules a run is greeted with are read from the home the installed extension owns

The extension SHALL read the machine-wide rules text from one file in the agent home the machine already keeps its settings, packages and skills in, SHALL re-read that file whenever it has changed since the text was last read, and SHALL NOT keep the rules as constants in its source or carry into a run a rule older than the last change to that text.

#### Scenario: A rule written since the last run reaches this run

- **WHEN** a rule is written into the rules text at the agent home and a new run starts
- **THEN** the text handed to that run carries the rule, and nothing about the extension's source changed

#### Scenario: Nothing was written between two compositions

- **WHEN** the rules text is composed twice and that file was not written between them
- **THEN** the file is read once, the second composition carries the same text, and the answer still names the file it came from

## REMOVED Requirements

### Requirement: The cost of the rules text is stated where it is paid
**Reason**: The reader's word of 2026-12-01 - «Мы отказываемся от подсчётов», «Мы перестаём всё измерять» - cancels the machine's counting of a run's lengths and contexts. This requirement is that counting: the characters each rules text brought, the characters the standing section holds in the run's own record, and the figure a bound was moved for. Its measure (`measure/rules-length-budget.mjs`) was already removed on 2026-12-01 by `change-artifacts-are-written-by-the-tools-that-own-them` row 2.3, so the requirement asks for a reading no script answers.
**Migration**: The half that is not a figure stays standing elsewhere: "The rules a run is greeted with are read from the home the installed extension owns", modified by this change, keeps the naming of the file each rules text came from, and `agent-instruction-voice`'s "The standing rules block is placed where a run reads it and counted as rules" keeps the rule count and the rule bound.

### Requirement: The wall time a run waits inside a tool call is a standing measurement
**Reason**: The same word cancels the measuring of a run's time. This requirement is a standing measure over a session's wall time inside tool calls, and its script `measure/tool-wall-time.mjs` and its guard are removed by this change.
**Migration**: Nothing replaces it. The bound a step is given stands in `machine-script-execution` ("A shell step that names no stop time is given the machine's bound") as behaviour the machine enforces, not as a measurement reported to a run.
