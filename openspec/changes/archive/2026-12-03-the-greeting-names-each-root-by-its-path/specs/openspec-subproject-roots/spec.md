## MODIFIED Requirements

### Requirement: A directory above several OpenSpec roots names the roots it holds

When the directory a call works in holds no OpenSpec root and a child of it does, the answer SHALL name those children as the roots it can work in, each by the full path of the directory that holds it together with the name a call passes as `store:`, with the open-row count of each, and SHALL write nothing until a call names one.

#### Scenario: A session stands above two repositories

- **WHEN** a tool is called in a directory holding no openspec/ while two of its children do
- **THEN** the answer names both children by their paths and by the names a call passes, says how many rows stand open in each, and writes no file

#### Scenario: A named sub-project takes the write

- **WHEN** a writing call names one of those children
- **THEN** its artifact or its row lands under that repository's openspec/changes/, and the answer names the path

#### Scenario: A directory holds thousands of roots

- **WHEN** the directory a call works in holds three thousand OpenSpec sub-roots
- **THEN** the answer names at most twenty of them with their paths, in the sorted order the reading produces, says how many more stand there, names the call that lists them all, and its text stays under four thousand characters

### Requirement: The roots a session can write in are reported to it

The message handed to a session at the start of a run, and the stores question, SHALL report the OpenSpec roots reachable from the session's directory - the registry's and the sub-projects alike - each named by the full path of the directory that holds it beside the id a run passes as `store:`, each marked which kind it is, and SHALL state whether the session's own directory stands inside one of those roots or above all of them.

#### Scenario: The stores question is asked above several repositories

- **WHEN** the stores question is asked in a directory holding sub-projects that are OpenSpec roots
- **THEN** the answer lists the registered stores and the sub-projects, each marked registry or sub-project and each carrying the path of the directory that holds it

#### Scenario: A session starts in a directory littered with temporary roots

- **WHEN** a session starts in a directory holding thousands of OpenSpec sub-roots
- **THEN** the greeting it is handed names at most twenty roots with their paths and the count of the rest, in the sorted order the reading produces, and the request about to leave still fits the model's context window

#### Scenario: A session starts inside one of the roots it is handed

- **WHEN** the directory a session works in is itself an OpenSpec root and children of it hold others
- **THEN** the greeting names which of the roots it reports is the one its own directory stands in
