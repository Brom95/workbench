# session-skill-selection Specification

## Purpose
States, at the start of every run, which of the machine's skills carry the work the session is standing in, so a run spends its attention on the skills that apply instead of rediscovering which ones do. It covers what the statement owes - the names, the project fact behind them, and the rest of the list named as standing for the moment they apply - and the rule that no skill is taken away from a session, because the skill a run has not needed yet is the one it may need next.

## Requirements

### Requirement: The session is told which of the machine's skills carry its work

The extension MUST state the machine's skills in the standing rules text as routes: a line names one situation and the entry skill that carries it, with the path of the file the run opens. The standing text MUST NOT compose a list of every skill, MUST NOT name a second skill for the same situation, and MUST NOT remove a skill from what the session can reach.

#### Scenario: A session starts on a change

- **WHEN** a run begins in a project holding an active change
- **THEN** the standing text carries the route line for that work with the entry skill and its file path, and every skill of the machine remains openable by a name a route or that entry skill gives

#### Scenario: A session starts where the machine's skills carry nothing

- **WHEN** a run begins in a directory that holds no OpenSpec root, or in a root with no active change
- **THEN** the standing text carries no route line, and every skill the machine holds remains openable by its named path

### Requirement: Telling which skills carry the work removes no skill and leans on no list the harness composes

The statement of which skills carry the work MUST NOT remove a skill from what the session can reach, and it MUST NOT depend on a skill list the harness composes. When the run's prompt hands the extension no skills section at all, the machine's own log names that the choice could not be made for that run.

#### Scenario: A run is handed no skill list at all

- **WHEN** the run's prompt offers this extension no skills section to restate
- **THEN** the machine's own log names that the choice could not be made for this run, and the run goes on with the rules text it was given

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

### Requirement: An entry skill names the skills beneath it

The machine SHALL hold entry skills whose own text names the skills that carry the parts of the situation, with the
file path of each, so a standing rule names one entry skill and never a chain. A skill named only inside an entry
skill SHALL stay openable by the path that entry skill gives. A skill a declared package installs is a skill the
machine holds, and an entry skill may name it by that path; the parts a foreign skill's own body states are not
measured here.

#### Scenario: A run follows a route to the work beneath it

- **WHEN** a run opens the file of an entry skill its standing rules named for the situation it is in
- **THEN** that file names the skills under it with their paths, and the standing text named only the entry skill

#### Scenario: One situation, one entry skill

- **WHEN** the standing rules are composed for a situation the machine covers
- **THEN** one route line names one entry skill for it, and a second route line for the same situation is a defect the composition names

#### Scenario: An entry skill points at a skill the machine does not hold

- **WHEN** the standing scan reads an entry skill that names a skill file the machine does not have
- **THEN** the scan fails, naming the entry skill and the name it pointed at

#### Scenario: The route reaches a skill a package the machine declares installs

- **WHEN** an entry skill names a skill file under a package the machine's settings declare
- **THEN** the scan counts it as held, and the skill is measured for its parts by the repository that ships it

### Requirement: No skills section and no filler line is composed

The standing text SHALL NOT compose a skills section or a heading of its own, and when no situation of the project carries a skill it SHALL compose no line about skills. The route lines stand inside the machine rules text.

#### Scenario: Nothing carries the work and nothing is said about skills

- **WHEN** a run begins where no situation of the project names a skill
- **THEN** the composed text holds no skills heading, no route line and no sentence saying that there is nothing to carry

#### Scenario: A route line stands inside the machine block

- **WHEN** a situation of the project names an entry skill
- **THEN** its line stands inside the marked machine rules block, and the composition adds no section around it

### Requirement: An entry skill over its bound splits into skills its own text names

The workbench SHALL state one character bound for the own body of an entry skill and SHALL name the child split a body passing the bound calls for: the parts answering one situation of their own move into a child skill the entry names by path, and the entry keeps the order and the route lines. The check that a shipped entry skill stands under the bound is a test the repository runs with its suite; no standing reading prints a figure beside a body.

#### Scenario: An entry skill passes the bound

- **WHEN** the repository's test finds an entry skill whose own body passes the bound the machine states
- **THEN** the test names that skill, the bound it passed and the parts a child skill would take, and the split is written as the change the finding asks for

#### Scenario: Every entry skill stands under the bound

- **WHEN** the repository's test runs over the shipped entry skills and each stands under the bound
- **THEN** the test answers 0 fail and names no split

#### Scenario: A child skill is carved and the route still holds

- **WHEN** a child skill is carved out of an entry skill that passed the bound
- **THEN** the entry skill's own text names the child by the path a run opens, and the standing rules still name only the entry skill

### Requirement: A rule naming a skill the machine does not hold is named

The workbench SHALL read both live rules texts for the skills they name by name, and SHALL name a rule whose named skill is not a skill the machine holds, or whose naming carries no path a run opens, with the path of the package that holds that skill when a declared package holds it. The reading writes no byte into either rules text and creates no skill file.

#### Scenario: A rule names a skill another extension ships

- **WHEN** a live rules text holds a rule naming a skill a declared package installs, and the rule carries no path
- **THEN** the answer names the rule, the rules text holding it, and the path that package gives, and no rules text is rewritten

#### Scenario: A rule names a skill nobody holds

- **WHEN** the reading finds a rule naming a skill no held skill file and no declared package carries
- **THEN** the answer names that rule as pointing at a skill the machine does not hold, and names no path it did not read

#### Scenario: Nothing dangles

- **WHEN** every rule that names a skill names a held skill with the path a run opens
- **THEN** the answer says no rule dangles and composes nothing beside that statement

### Requirement: The reading that names a situation carried twice reads both live rules texts

The workbench SHALL look for a situation named by more than one route line across both live rules texts it composes - the reader's own text and the machine rules text - and SHALL name the duplicated situation with each line that carries it. A route line of either text counts, and a line of one text is compared with the lines of the other as well as with the lines of its own.

#### Scenario: One situation is routed once in each text

- **WHEN** a situation of the run's work is named by a route line of the reader's text and by a route line of the machine text
- **THEN** the reading names the situation and both lines, and the standing text is not sent with the situation carried twice

#### Scenario: The two catalogues name disjoint situations

- **WHEN** every situation of the run's work is named by exactly one route line across both texts
- **THEN** the reading answers no duplicate

### Requirement: A skill body names the calls its procedure uses

The machine SHALL carry one named table pairing each of its skills with the calls that skill's procedure reaches for, and a check SHALL read every paired skill body against its row of that table. A body that does not name a call the table pairs with it fails the check and is named with the call it left out. A call the table pairs with a skill SHALL be a call a session of this machine can write, and the table names no call a procedure does not use.

#### Scenario: A body leaves out a call its procedure uses

- **WHEN** the check reads a skill whose procedure starts a step in the background and takes its result later, and the body names none of the calls that start, weigh and take that step
- **THEN** the check fails naming the skill and each call the body left out

#### Scenario: A table names a call no session can write

- **WHEN** the table pairs a skill with a call the session's own tool surface does not carry
- **THEN** the check fails naming the pair, because the procedure would reach for a call its run cannot write

#### Scenario: A skill whose procedure uses no named call

- **WHEN** a skill carries a procedure that asks no call of this machine - a reading of a file, a weighing written in prose
- **THEN** the table names no call for it and the check answers that skill as paired with nothing

### Requirement: A code-work route line names the entry skill and its exclusions

The standing rules text SHALL carry one route line for code work the run undertakes, naming the entry skill `working-with-code` and the full path of its file. The line SHALL cover reading, changing, generating or deleting code in a project, deciding whether a piece of work is a code change, and working an OpenSpec change. The line SHALL carry the exclusions: a step that only runs an existing command, reads a file to answer a question, or measures the machine's records does not open the skill.

#### Scenario: A code-work route opens the entry skill

- **WHEN** a run undertakes code work in a project
- **THEN** the standing text carries the route line with the entry skill `working-with-code` and its full file path, and the run opens that skill before the reading that serves the change or any code is written

#### Scenario: A question-only read does not open the code skill

- **WHEN** a step only runs an existing command, reads a file to answer a question, or measures the machine's records
- **THEN** the route line does not send the run to `working-with-code`, and the skill is not opened for that step
