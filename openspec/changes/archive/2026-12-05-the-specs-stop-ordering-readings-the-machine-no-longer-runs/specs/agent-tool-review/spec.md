# agent-tool-review delta

## MODIFIED Requirements

### Requirement: A machine skill states its three parts

Every skill the repository installs for the machine MUST state three parts in natural language: when the skill applies, what following it consists of, and where it ends - the fact that makes the session stop following the skill and return to plain work. The repository checks this with its own test suite, and a skill missing one of the parts is a failed check, not a style note. No standing measure prints the parts: the machine runs no measure, and the test is the check.

#### Scenario: A skill with no end fails the standing check

- **WHEN** the repository's test suite runs over a skill whose front matter says when to load it and whose body never says where following it stops
- **THEN** the suite answers one fail naming the skill and the missing part, and the test exits non-zero

#### Scenario: Every shipped skill states its three parts

- **WHEN** the repository's test suite runs over the skills it ships and each states all three parts
- **THEN** the suite answers 0 fail and names no skill
