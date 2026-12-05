## MODIFIED Requirements

### Requirement: A directory above several OpenSpec roots names the roots it holds

When the directory a call works in holds no OpenSpec root and a child of it does, the answer SHALL name those children as the roots it can work in, each by the full path of the directory that holds it together with the name a call passes as `store:`, with the open-row count of each, and SHALL write nothing until a call names one - unless the call itself names a change and exactly one of those children holds it, in which case the call SHALL work in that root and its answer SHALL name the path it resolved to. A change no child holds, and a change two children both hold, leave the refusal standing.

#### Scenario: A session stands above two repositories

- **WHEN** a tool is called in a directory holding no openspec/ while two of its children do
- **THEN** the answer names both children by their paths and by the names a call passes, says how many rows stand open in each, and writes no file

#### Scenario: A named sub-project takes the write

- **WHEN** a writing call names one of those children
- **THEN** its artifact or its row lands under that repository's openspec/changes/, and the answer names the path

#### Scenario: The call names a change one child holds

- **WHEN** a tool is called above two repositories without naming a store, root or project, and names a change exactly one of the children holds
- **THEN** the call works in that child's root, its answer names the resolved path, and no refusal asks for the root by hand

#### Scenario: The change no child holds, or two hold

- **WHEN** a tool is called above two repositories without naming a root and names a change no child holds, or a change both children hold
- **THEN** the answer is the refusal that names both roots, and nothing is read or written

#### Scenario: A directory holds thousands of roots

- **WHEN** the directory a call works in holds three thousand OpenSpec sub-roots
- **THEN** the answer names at most twenty of them with their paths, in the sorted order the reading produces, says how many more stand there, names the call that lists them all, and its text stays under four thousand characters
