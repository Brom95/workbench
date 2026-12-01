## ADDED Requirements

### Requirement: A change in the home of the live rules texts is noticed when it happens

The workbench SHALL watch the directory that holds the live rules texts - the reader's own and the machine's - for
the life of a session, opened when that session starts and closed when it ends, and SHALL open no such watch before
a session exists. Any change noticed in that directory SHALL retire the readings the session holds of both rules
texts, so that the next composition reads them again, and SHALL NOT write anything about the change into the
session's conversation.

#### Scenario: A manual edit of either rules text is noticed without choosing the file

- **WHEN** either live rules text is rewritten by hand while a session runs
- **THEN** the change is noticed without waiting for a composition, whichever of the two files was written, and the
  next request carries the new text

#### Scenario: The notice is not a message

- **WHEN** the watch retires the held readings of a session
- **THEN** no entry of any kind naming the change stands in that session's conversation, and the standing text
  carries no instruction to look for a change

#### Scenario: The watch ends with the session

- **WHEN** a session shuts down
- **THEN** the watch over that directory is closed with it, and no watch stands between sessions

## MODIFIED Requirements

### Requirement: The rules block is checked at the named moments, not only at the start

The workbench SHALL look for its rules block in the context a run works in whenever a watched rules file is noticed
by the watch over its home, a compaction happens or fails, a session starts or is replaced, the session is moved
through the tree, another handler returns a conversation with fewer messages, or a rule is written by this run's own
tool call. It SHALL keep one comparison standing before every model call.

#### Scenario: The comparison that stands before every call reads no file

- **WHEN** a model call is about to be made and no named moment has fired since the last comparison
- **THEN** the held rules text was compared against the block standing in the context, and the rules file was not
  read for that comparison

#### Scenario: A block that vanished from the conversation is put back

- **WHEN** another handler returns a conversation with fewer messages than it was given and the rules block stood
  among the removed ones
- **THEN** the next request is met with the block standing again

#### Scenario: A rules text changed by other hands is met at the next composition

- **WHEN** a watched rules text is written while the session runs and its file stamp changed since the held reading
- **THEN** the next standing text carries the new text read from the file, and the session is given no message about
  the change