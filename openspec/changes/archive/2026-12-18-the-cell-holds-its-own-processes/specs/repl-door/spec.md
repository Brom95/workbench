## ADDED Requirements

### Requirement: The standing text teaches the cell to hold its own processes

The composed text a repl session is greeted with SHALL teach that a process the cell spawns - a shell, an
interpreter, a worker - stands in a variable the REPL keeps between calls, SHALL say a reset clears the held
processes with its notice, and SHALL name the wiring a held process needs as one pattern. The built-in door's
variant carries no such teaching: a built-in codemode script runs stateless per call in the sandbox.

#### Scenario: A repl session reads the teaching

- **WHEN** the standing text is composed for a repl session
- **THEN** it names the held-process capacity, the reset's clearing of it, and the wiring pattern

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the standing text is composed for an on or only session
- **THEN** it carries no sentence teaching the held-process capacity
