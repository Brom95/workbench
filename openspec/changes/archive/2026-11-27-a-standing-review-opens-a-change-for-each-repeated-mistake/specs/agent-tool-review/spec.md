## MODIFIED Requirements

### Requirement: The machine carries the checklist for its own tools

The system SHALL install, machine-wide and for every project a session runs in, the checklist a review of the tools a
repository adds to an agent's own session works through. The checklist SHALL be found by the moment it applies - a tool
added, a tool changed, a review written - and SHALL NOT be a standing rule repeated into every request. The same
review SHALL also be run standing, on this machine's own session records, without the reader asking for it.

#### Scenario: The checklist is complete enough to review against

- **WHEN** the checklist is opened to review or to write such a tool
- **THEN** it covers naming the call the tool replaces, the shape of a workflow over an API passthrough, names that
  do not clash across the machine, signal over plumbing, bounded answers with honest counts, refusals that teach,
  where the agent's authority boundary belongs, and what a description must say about its own actions

#### Scenario: A tool is added

- **WHEN** a session adds or changes a tool it intends the agent to call
- **THEN** the checklist is available to that session under the machine's own skills, with no path of this
  repository in it

#### Scenario: A review of the tool surface is written

- **WHEN** the reader asks what to improve about the agent's tools, a review of them is being written, or the standing
  reading of the machine's own records finds a mistake that repeats
- **THEN** the review works through the checklist and names the number each of its claims rests on

#### Scenario: The standing review stops at the proposal

- **WHEN** the standing reading of the machine's own session records finds a mistake that repeats and no change
  guards it
- **THEN** the change that mistake deserves is stated with its count and the reading that counted it, and no code is
  written, no rules text is edited, and no change is closed or archived
