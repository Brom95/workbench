## ADDED Requirements

### Requirement: A requirement lives in the one capability spec it is about

Each requirement title this repository's capability specs hold SHALL appear in exactly one of them, and a guard SHALL
fail naming a title that stands in two.

#### Scenario: A delta carries a requirement into the wrong capability

- **WHEN** the archive of a change applies a delta whose section belongs to another capability
- **THEN** the guard names the duplicated title and the two specs it stands in

#### Scenario: The same rule is wanted by two capabilities

- **WHEN** two capabilities each need the same behaviour stated
- **THEN** the rule is written once, in the capability that owns it, and the other capability refers to it rather
  than repeating it
