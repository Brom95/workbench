# workbench-journal Specification

## Purpose

What the workbench writes about its own acts, where that record stands, and the boundary between it and the
stream a client draws with. The journal is for the operator who reads the machine afterwards; it is not part of
what a run is greeted with.

## ADDED Requirements

### Requirement: The journal stands in a file the operator can read

The workbench SHALL append each journal line to one journal file under the agent home at the moment the line is
produced, and SHALL keep that file at the same address for every run of the machine, so that reading the journal
does not depend on which client the run was started in.

#### Scenario: A line is readable before the run ends

- **WHEN** the workbench journals an act while a run is in flight
- **THEN** the journal file holds that line without the run having ended, and no later run is needed to see it

#### Scenario: The address does not move between runs

- **WHEN** two runs of the same machine journal an act
- **THEN** both lines stand in the same file, in the order they were produced

### Requirement: The journal does not ride the stream a client draws with

The workbench SHALL NOT write journal text to the process error stream or to the standard output stream, and SHALL
leave those streams to the client that owns them.

#### Scenario: A console client keeps its own screen

- **WHEN** a run works in a console client that draws its footer on the same stream the workbench used to write to
- **THEN** no journal text stands among the bytes the client draws, and the client's own lines are unchanged

#### Scenario: A host that captures the error stream receives no workbench line

- **WHEN** another program holds the child's error stream for its own report
- **THEN** no workbench journal line arrives through it, and that program is told where the journal stands instead

### Requirement: A journal line names the act it records and stays one line

The workbench SHALL write each journal act as one line naming the act and the identifiers that act already
carries - the change, the row, the tool call, the file - and SHALL NOT put rules text, a tool's answer or a
multi-line body into a journal line.

#### Scenario: A bounded step is named by the call it bounded

- **WHEN** the workbench bounds a step that named no stop time and journals it
- **THEN** the line names that tool call and the bound it was given, on one line

### Requirement: The journal stays bounded and its age is readable

The workbench SHALL keep the journal in files separated by the day their lines were written and SHALL bound the
size of each day's file, naming in the file itself when a day's journal was cut.

#### Scenario: A day over its bound is cut and says so

- **WHEN** a day's journal reaches its bound
- **THEN** the oldest lines are dropped, the file carries the line naming how many were dropped, and the newest
  lines keep their place
