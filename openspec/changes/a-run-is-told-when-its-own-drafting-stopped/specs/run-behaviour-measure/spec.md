## ADDED Requirements

### Requirement: A run is told when its own drafting stopped

The standing reading over a window SHALL count the answers a run sent the reader and the draft-and-rewrite pairs
the machine's scratch draft home holds for that window, and SHALL name the drafting rule when the pairs fall short
of the answers, quoting the counts it read.

#### Scenario: A window where drafting stopped

- **WHEN** the reading covers a window in which an answer was sent with no pair standing in the draft home
- **THEN** the answer names the shortfall and the rule it belongs to, rather than leaving the gap for the reader to
  notice

#### Scenario: A window where the pairs stand

- **WHEN** the reading covers a window whose answers each have their pair
- **THEN** the reading reports the pair count beside the answer count and says nothing is missing
