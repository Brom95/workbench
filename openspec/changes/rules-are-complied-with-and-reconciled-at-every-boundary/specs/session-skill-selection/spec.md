## ADDED Requirements

### Requirement: A rule of the reader's own text names the skill that stands for a situation

The workbench SHALL read its rules text for the skills it names by name and SHALL tell a run, at its start, which of the listed skills a rule of that text names, stating that the body of such a skill stands in the file the run opens rather than in the run's context. The workbench SHALL count, once per session for each such skill, the body characters of the opening made in the session's own tool calls, and SHALL write that count where a reading can find it without adding anything to the prompt.

#### Scenario: A rule names a skill and the run is told

- **WHEN** a rule of the rules text this run works under names a skill by its own name
- **THEN** the skill list the run reads names that skill as named by a rule and says the body is not carried

#### Scenario: The opening of a named skill is counted once

- **WHEN** the session opens the file of a skill its rules text names
- **THEN** the count names the skill and the body characters once for the session, and a further opening of the same file adds nothing

#### Scenario: Rules that name no skill cost nothing beside the list

- **WHEN** the rules text names no skill by name
- **THEN** the answer says no skill is named by a rule, and no body text reaches the run

## REMOVED Requirements

### Requirement: A skill whose trigger holds is carried into the run

**Reason**: the reader's word of 2026-11-30 is "От тригеров отказываемся" - the machine stops computing which situation a run stands in to decide which skill body to hand it. The carriage also cost more than it bought: the bound skill body measured 11,599 characters at a session's own boundary, while the standing offer the same skills already had cost nothing extra at that moment.
**Migration**: the reader's own rules text names a skill by name (the requirement added above), and the run opens the skill's file when its description names the moment. A `triggers:` line in a skill's frontmatter no longer means anything to this machine and is gone from the skills that carried one.