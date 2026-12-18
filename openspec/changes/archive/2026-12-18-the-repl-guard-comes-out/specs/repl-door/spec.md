## REMOVED Requirements

### Requirement: Writes from the REPL pass through the guarded doors

Reason: the reader's ruling of 2026-12-19 («убирай guard»). The measurement of the same day (scratch/repl-guard-probe.mjs)
showed the mechanism covers only the async half - fs.writeFileSync and require("fs").writeFileSync under a guarded root
land on disk with no guard answering - and the host's bash writes the agent's home unrefused, so the mechanism is
friction against accidents, not a boundary. The machine follows pi's upstream stance of no sandbox.

#### Scenario: The script writes a file the guards watch

- **WHEN** a REPL call writes to a path under a guarded root
- **THEN** the write passes the guard like any other written call, and a refusal leaves the file unchanged

#### Scenario: The door description carries the shape

- **WHEN** the standing text is read against a repl session
- **THEN** it carries the repl door's description: the call shape, the memory bound, the timeout, and the split
  between the direct surface and the guarded doors

## ADDED Requirements

### Requirement: The standing text carries the repl door's description

The composed text a repl session is greeted with SHALL name the door's call shape, its memory bound and its
per-cell timeout, and SHALL name no guarded write surface: the description promises what the runtime holds. The
door's own description stands filled from the same reading, so no second copy of the shape exists.

#### Scenario: A repl session reads its door's description

- **WHEN** the standing text is composed for a repl session
- **THEN** it names the call shape, the memory bound and the per-cell timeout, and carries no sentence promising a
  guarded surface

#### Scenario: The door's description is filled from the same reading

- **WHEN** the codemode door under repl composes its own description
- **THEN** it carries the same sentences the standing text carries for the door
