## ADDED Requirements

### Requirement: A changed rules text reaches the session through the standing text

The workbench SHALL carry a rules text that changed - the reader's own or the machine's - into the standing text a
run is met with, into the marked rules block of the requests it sends, and into the summary that carries the block
through a compaction, and SHALL NOT write a message about that change into the session's conversation.

#### Scenario: A rules file rewritten while the machine works is met by the next composition

- **WHEN** either watched rules text is written while a session runs
- **THEN** the next standing text and the next request carry the new text, each block naming the file it was read
  from and the moment of that reading

#### Scenario: No message about the change arrives

- **WHEN** either watched rules text changes while a session runs
- **THEN** no custom message about the rules stands in that session's conversation, and nothing in the standing
  text tells the run to look for a change

## MODIFIED Requirements

### Requirement: The rules block is checked at the named moments, not only at the start

The workbench SHALL look for its rules block in the context a run works in whenever a compaction happens or fails,
a session starts or is replaced, the session is moved through the tree, another handler returns a conversation with
fewer messages, or a rule is written by this run's own tool call, and it SHALL treat a watched rules text whose
file stamp changed since the held reading as text to be composed into the next standing text. It SHALL keep one
comparison standing before every model call.

#### Scenario: The comparison that stands before every call reads no file

- **WHEN** a model call is about to be made and no named moment has fired since the last comparison
- **THEN** the held rules text was compared against the block standing in the context, and the rules file was not
  read for that comparison

#### Scenario: A block that vanished from the conversation is put back

- **WHEN** another handler returns a conversation with fewer messages than it was given and the rules block stood
  among the removed ones
- **THEN** the next request is met with the block standing again

#### Scenario: A rules text changed by other hands is met at the next composition

- **WHEN** a watched rules text is written while the session runs and no named moment has fired
- **THEN** the next standing text carries the new text read from the file, and the session is given no message
  about the change

## REMOVED Requirements

### Requirement: A rule that moved while a session runs is handed to that session as its own text

**Reason**: the reader's word of 2026-12-01 - «изменение файла правил (пользовательских или машинных) не должно
уведомлять агента, но должно пересобрать контекст и системный промпт» - withdraws the message: a running session
is not told about a rules change. Measured 2026-11-25 00:00 - 2026-12-02 00:00 with `journalctl --user --grep`: 44
lines of `rules watch: the settle boundary carries N moved rule(s) as their own text`, each one a message written
into a session.

**Migration**: the duty it served is carried by `A changed rules text reaches the session through the standing
text`, added in this delta, and by `The standing rules stand in every request the run sends`, which already
replaces a block that stands with the held text. `rulesMovedNotice` and the `agent_before_settle` handler that
wrote the message are removed with this requirement.

### Requirement: The notice for a text-level move names which moved text left and which stands

**Reason**: it governs a notice that no longer exists. It stands here so the wording rule that once stopped a run
from re-adopting a retired rule is not lost silently: what it protected - that text named as gone is never
presented as standing - is now held by the fact that the standing text is re-read from the file rather than
retold to the run.

**Migration**: nothing replaces it. `units/workbench/rules-move-notice.test.mjs` and `rulesMovedNotice` in
`units/workbench/kernel.js` are removed by this change.
