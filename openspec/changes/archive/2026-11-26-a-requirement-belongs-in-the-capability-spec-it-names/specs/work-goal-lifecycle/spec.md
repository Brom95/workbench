## REMOVED Requirements

### Requirement: A capability spec of this repository states a Purpose someone wrote

Reason: it is a rule about the shape of a capability spec, not about a change's goal. The archive of
a-capability-spec-states-its-purpose-and-one-behaviour applied it here because that change's work-goal-lifecycle
delta carried an ADDED section meant for the spec-shape capability. It stands in openspec/specs/spec-shape/spec.md.

#### Scenario: The rule is read from the capability it belongs to

- **WHEN** a reader asks what the rule about a spec's Purpose requires
- **THEN** it is read from spec-shape, and this capability holds no copy of it

### Requirement: A requirement states one behaviour

Reason: the same mistake carried this rule into the goal lifecycle as well. It stands in
openspec/specs/spec-shape/spec.md.

#### Scenario: The rule is read from the capability it belongs to

- **WHEN** a reader asks what the bound on a requirement's text requires
- **THEN** it is read from spec-shape, and this capability holds no copy of it
