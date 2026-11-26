# agent-tool-review delta

## MODIFIED Requirements

### Requirement: The installed skill copy is the repository's copy

The standing surface check MUST report, for each machine skill, whether the installed copy equals the repository
source: same, differs, or not installed, naming both paths. Closing a difference means installing from the repository,
not editing the installed file. A copy the checkout no longer builds at all MUST be counted apart from one the machine
merely lacks, so the number a run could install from is not inflated by record lines no installer can satisfy.

#### Scenario: An installed skill edited in place

- **WHEN** a session writes to the machine's installed skill file without changing the repository's source of
  the same skill
- **THEN** the surface answer names that skill as differing from its source, with the two paths

#### Scenario: A skill the repository stopped building is not a skill the machine lacks

- **WHEN** an install record names a skill whose source this checkout no longer holds and whose installed copy is
  gone as well
- **THEN** the answer counts it apart from the skills whose source the checkout still holds, names it with the paths
  its record line carries, and says the count a run can install from excludes it
