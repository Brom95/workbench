## ADDED Requirements

### Requirement: The sweep names the tracked files nothing in the repository names

The workbench SHALL hold a sweep that reads the files a repository tracks and answers, per file, whether any other tracked file names it, saying for each candidate what kind of file it is and why no name was found. The sweep SHALL print its limits beside its candidates and SHALL NOT delete or change any file it reports.

#### Scenario: A candidate is reported with its kind and its reason

- **WHEN** a tracked file is named by no other tracked file
- **THEN** the answer names the file, its byte size, the kind the sweep inferred, and the reason no name was found

#### Scenario: A file found by its test at run time is not reported

- **WHEN** a test discovers a fixture by path rather than by naming the fixture file
- **THEN** the fixture is not listed as a candidate, and the answer says it was kept because the runner finds it

#### Scenario: The sweep touches nothing

- **WHEN** the sweep runs over a checkout
- **THEN** every tracked file stands with the same bytes it had before the run

### Requirement: The sweep reaches the directory above the stores

The sweep SHALL cover the directory that holds the stores as well as a store's own checkout, so a file belonging to no tool of any store is named where it stands.

#### Scenario: A stray file above the stores is named

- **WHEN** a file stands in the directory above the stores and no tracked file of any store names it
- **THEN** the answer names it with its size and its contents' shape, and says which stores were read
