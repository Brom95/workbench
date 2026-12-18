## ADDED Requirements

### Requirement: The REPL carries a persistent package directory

A repl session's door SHALL run its REPL with one persistent env directory under the agent home, and a package
installed into that directory SHALL stand across the REPL's resets and across sessions, importing bare from the
cell. The standing text's repl variant SHALL name the directory in one sentence; the built-in door's variant
SHALL carry no such sentence.

#### Scenario: The default deps name the directory

- **WHEN** the default deps are read for a repl session
- **THEN** the env directory provider answers one directory under the agent home

#### Scenario: A package installed under the directory outlives the REPL

- **WHEN** a cell installs a package under the env directory, the REPL resets, and a fresh REPL imports the package
- **THEN** the import resolves from the env directory and the cell receives the package's own export

#### Scenario: A repl session reads the teaching

- **WHEN** the standing text is composed for a repl session
- **THEN** it names the env directory and that packages installed under it stand across resets and sessions

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the standing text is composed for an on or only session
- **THEN** it carries no sentence naming the env directory