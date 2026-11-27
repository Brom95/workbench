## MODIFIED Requirements

### Requirement: The rules a run is greeted with are read from the home the installed extension owns

The extension SHALL read the machine-wide rules text from one file in the agent home the machine already keeps its
settings, packages and skills in, SHALL re-read that file whenever it has changed since the text was last read, and
SHALL NOT keep the rules as constants in its source or carry into a run a rule older than the last change to that
text.

#### Scenario: A rule written since the last run reaches this run

- **WHEN** a rule is written into the rules text at the agent home and a new run starts
- **THEN** the text handed to that run carries the rule, and nothing about the extension's source changed

#### Scenario: Nothing was written between two compositions

- **WHEN** the rules text is composed twice and that file was not written between them
- **THEN** the file is read once, the second composition carries the same text, and the answer still names the file
  it came from and the number of characters it brought

## ADDED Requirements

### Requirement: The machine's global rules text is one file, and nothing stands beside it

The machine SHALL carry its global rules text in one file the reader can open and edit at the agent home, SHALL keep
no copy of that text in a source file or in what the extension ships, and a compile into that file SHALL fold a line
that a numbered rule already carries rather than pay for it twice. A machine with no rules file yet SHALL be told
which file is missing rather than be handed rules the extension composed.

#### Scenario: A second global rules text is left standing

- **WHEN** a run is greeted by the compiled rules file and another global rules text the harness appends
- **THEN** the guard names both paths and the compile that was to remove one of them

#### Scenario: A line duplicated by a numbered rule is compiled

- **WHEN** text being compiled into the rules file repeats what a numbered rule already says
- **THEN** the compile names the line, the rule that carries it, and leaves the line out of the compiled text

#### Scenario: A rules text stands in a source file

- **WHEN** the extension's checkout or its installed package holds a rules text of its own
- **THEN** the guard names the path and the one file the machine's rules stand in, and the suite is red until the
  copy is removed

## REMOVED Requirements

### Requirement: A rule a run rewrites goes into the live rules text, not into the shipped default

**Reason**: there is no shipped default to rewrite by mistake. The one rules file at the agent home is what a run
rewrites, and a rules write aimed at the extension's own source tree is refused naming that file.

### Requirement: The shipped default seeds the live rules text

**Reason**: the extension ships no rules text and writes none for a machine that has none yet (the reader's word of
2026-11-27: the one file is the source of all rules). A machine whose rules file is missing is told which file is
missing.
