# tool-surface-discovery Specification

## Purpose
The run-start text that tells a session which tools a script can call, naming each with the arguments and action words its own declaration carries. It also prices the ways a run finds a tool it was not shown and states what the session's declared tools actually hold, so a claim a message makes about tools is one its own counts can show.

## Requirements

### Requirement: A check fails when the catalog and the reported declaration disagree

A check over the composed catalog MUST fail when a line names an argument or an action word that the process's own declaration for that tool does not carry, and when a tool whose declaration declares action words is listed without them.

#### Scenario: A line names an argument the declaration does not carry

- **WHEN** a catalog line names an argument the reported declaration of that tool does not accept
- **THEN** the check fails, naming the tool and the argument it invented

#### Scenario: A declared action vocabulary is left out of the line

- **WHEN** a tool whose declaration declares action words is listed with none of them
- **THEN** the check fails, naming the tool and the words its declaration carries

### Requirement: The standing text names the finding route, cheap first

The standing rules text a run is greeted with SHALL name the way to a tool the session was not shown as the one call
a script writes for it: `await tools.find_tool({ query })`. It SHALL NOT name a second finding call, a catalog of
tools beside it, or a measured size, window or count of those calls, and it SHALL name no fallback of its own - the
fallback stands in the finding answer's own text.

#### Scenario: The route is named as calls, cheap one first

- **WHEN** the standing rules name the way to a tool the session was not shown
- **THEN** they name the finding answer in the form a script writes and name no catalog beside them and no second
  finding call

#### Scenario: No price stands in the standing text

- **WHEN** the standing rules name the finding route
- **THEN** no measured figure of a route travels in that text, and a run that wants one takes it from a measure

#### Scenario: The fallback is named with the answer

- **WHEN** a run asks the finding answer and no reported tool fits the work
- **THEN** the answer names `bash` as the way the work is done, and the standing text carries no fallback line of its
  own

#### Scenario: A named call is one this session's script completes

- **WHEN** the standing rules name a call for the finding answer
- **THEN** a script of that session made with the named form returns a tool, and a form the script answers
  "is not defined" stands in no rule

### Requirement: The withdrawn-call sentence states the state without the session's tool counts

The run-start text MUST state which state it measured - the call declared and taken out, the call declared while the harness answers no call to change the set, the call not declared at all, or the call kept by the measurement switch - and MUST say, from the declared set of that session, whether it names the call. It SHALL NOT carry counts of the tools the process reports and SHALL NOT start a reading of the session's own surface to answer.

#### Scenario: The sentence is composed after a change to the declared set

- **WHEN** the run-start text is composed after a change to the declared set
- **THEN** the sentence names which state was measured and whether the declared tools name the call, and carries no tool counts beside it

### Requirement: The model-side finding call stays withdrawn in the script-only mode

A session in the script-only mode MUST have the model-side tool-finding call taken out of the tools it is declared, because every tool that call would load is already callable from a script. The withdrawal stands on the mode rule alone; no reading is run to price the two routes, and the text a run is handed names the mode without a count.

#### Scenario: A script-only session is handed the withdrawal

- **WHEN** a session in the script-only mode is handed the text that names the tools it was not shown
- **THEN** the text says the finding call is withdrawn by the mode rule and names no reading and no count

#### Scenario: A run asks for the call to stay declared

- **WHEN** a run asks for the finding call to stay declared
- **THEN** the call stays in the declared set, and the machine's own journal names the switch that asked for it

### Requirement: The script door carries the tools the standing text names

The one tool declaration a script-only session is given SHALL describe the tool it is, the call form a script writes for it, and exactly the tools the standing text names - no catalog and no sentence the standing text already carries. It SHALL be filled from the part the standing text composes for that mode, and carry the call that reads a file, the call that finds a tool, the machine's base calls, and the sentence that the finding call is asked first.

#### Scenario: The two lists are read against each other

- **WHEN** the guard reads the tool names standing in the composed rules and the tool names carried by the script door's description
- **THEN** a name carried in one and missing from the other fails the guard, naming both lists

#### Scenario: The harness's own catalog is not carried beside the rules

- **WHEN** the description of the script door is composed for a session in the script-only mode
- **THEN** it names no finding globals and no tool the standing text does not name, and the request the run sends carries no second list of tools

#### Scenario: The ask-first sentence reaches the declaration

- **WHEN** the description of the script door is filled for a session in the script-only mode
- **THEN** it carries the call that reads a file, the call that finds a tool, the machine's base calls with the arguments their declarations carry, and the sentence that the finding call is asked first, and names no finding global and no catalog

### Requirement: One door answers the finding work and the tool surface

The workbench SHALL answer the work of finding a tool, of reading the tool surface the process reports, and of
offering a rule sentence for the reader's text under one door with named action words. A call that names no action
word SHALL get the finding answer, and the surface reading and the offer SHALL be reached only when the call names
one. The machine SHALL NOT register a second tool for the same work.

#### Scenario: A call names no action word

- **WHEN** a run asks for the tool that answers a piece of work and names no action word
- **THEN** the answer is the finding answer: up to three tools, each with its arguments, its action words and its
  description, or the plain statement that no tool fits and the work goes to `bash`

#### Scenario: A run asks what the process reports

- **WHEN** the call names the surface reading
- **THEN** the answer names the tools the process reports with their arguments and with whether the session is
  shown each one

#### Scenario: A second door for the same work is registered

- **WHEN** the tool set the machine reports holds another tool whose work is finding a tool
- **THEN** the check fails naming the extra name and the work it duplicates

### Requirement: The finding answer names up to three tools or names bash

The workbench SHALL answer a request for a tool the session was not shown with up to three of the tools its ranking
reached for that work, each named with its argument names, its declared action words, the description its own
declaration carries and its signature, or with the plain statement that no tool fits and the work goes to `bash`.
The answer SHALL name the candidates it passed over, and SHALL NOT leave the run needing a second call to learn what
a named tool does.

#### Scenario: A query reaches several candidates

- **WHEN** a run asks for the tool that answers a piece of work the session was not shown and its ranking reaches
  more than one tool
- **THEN** the answer names up to three of them in the order the ranking put them, each with its arguments, its
  action words, the description its own declaration carries and its signature, and names the candidates it passed over

#### Scenario: No tool fits the work

- **WHEN** the work asked matches no tool the process reports
- **THEN** the answer says no tool fits and names `bash` as the way the work is done, and names the candidates its
  ranking reached and did not show

#### Scenario: A query is too vague to answer

- **WHEN** a request names no work the machine can rank against its tools
- **THEN** the answer is refused naming what was missing, and no tool name is guessed

### Requirement: The finding answer names what its own bound left out

The finding answer SHALL keep its own text inside the bound the machine holds for what one call puts in a request,
and when the candidates it would show cross that bound it SHALL show the ones that fit, name each one it left out
and state the bound it stopped at - in the answer that names tools and in the answer that says no tool fits.

#### Scenario: The candidates cross the bound the answer holds

- **WHEN** naming every candidate the ranking reached would carry the answer past the bound its own text holds
- **THEN** the answer shows the candidates that fit inside the bound, names each candidate it left out and says the
  bound it stopped at

#### Scenario: The answer that names no fitting tool still names its left-out candidates

- **WHEN** no tool fits the work asked and the ranking reached candidates it cannot all name
- **THEN** the answer names `bash`, names the candidates it left out inside its bound, and states the bound

### Requirement: The finding answer reaches the tools the script tool reports

The set the finding tool ranks SHALL be the tools the script tool reports to the run, and it SHALL hold the calls the standing text names at the step of calling a tool - `read`, `write`, `edit`, `bash`, `python`, `grep`, `find` and `ls` - each reached through the catalog group whose work that call answers. The order SHALL put first the tool whose own declaration answers the shape the request names, and a runner whose declaration names no such shape ranks below it.

#### Scenario: The calls the standing rules name are reachable through the finding answer

- **WHEN** a run asks the finding answer how to read a file, write a file, edit a file or run a command
- **THEN** the answer names `read`, `write`, `edit` or `bash` among the tools it shows, each with the arguments its own declaration carries

#### Scenario: A directory listing reaches the runners in the order their declarations answer it

- **WHEN** a run asks the finding answer for the way to list a directory
- **THEN** the answer shows `bash` above a runner whose own declaration names no listing shape, and names what it passed over

#### Scenario: A search call is reached by the work it answers

- **WHEN** a run asks the finding answer for the way to search text through the files of a directory, or for a file by the name it is written with
- **THEN** the answer names `grep` or `find` with the arguments that call's own declaration carries, and names the candidates it passed over

### Requirement: The finding answer names the skill that carries the work

When a run asks the finding tool for work that a skill of this machine carries, the answer SHALL name that skill with the path a run opens it by and a line of the situation its own description states. Skill lines SHALL stand after the tool lines, at two at most, inside the bound the answer keeps for its own text, and a query no skill fits SHALL name no skill.

#### Scenario: A run asks for work a skill carries

- **WHEN** a run asks the finding tool how to finish a step that needs more time than one run has
- **THEN** the answer names the skill that starts such a step as a background run of its own session, with the path a run opens it by

#### Scenario: A query fits a call and a skill

- **WHEN** a run asks for a call and a skill carries the work that call belongs to
- **THEN** the answer names the tool lines first and the skill lines after them, in one text, and names what it passed over

#### Scenario: No skill fits the question

- **WHEN** a query names work no skill of this machine carries
- **THEN** the answer names no skill and answers the tools as it did before the reading was added

### Requirement: Every call a session can write is named where its work is met

Each call a script of this machine may write SHALL be named in at least one place a run reaches for that work: the base line of the standing text, a catalog group the finding answer ranks from, the words a mechanism travels with when the step runs, or the body of a skill whose procedure uses it. A check SHALL name every such call with its place and fail on the calls no place carries.

#### Scenario: A call no place names

- **WHEN** a call a session can write stands in no base line, no catalog group, no mechanism sentence and no skill body
- **THEN** the check fails and names that call

#### Scenario: A call reached through the finding answer

- **WHEN** a call stands in a catalog group the finding answer ranks, and no skill body or standing line names it
- **THEN** the check counts the catalog group as its place and names it with the group

### Requirement: A tool the process reports is reached by its own whole name

The finding answer SHALL reach a tool the process reports when the question names that tool by its name in any
spelling - the whole name, a namespace-prefixed form, or a `__`-suffixed form, with separators folded one way - and
names it with its whole documentation and signature. The reading SHALL stand over every tool the process reports,
whether or not a catalog group carries it. A check SHALL fail on a reported tool that a question of its whole name
does not reach.

#### Scenario: A name with a separator is asked whole

- **WHEN** a run asks the finding answer with the whole name of a tool whose name carries a separator
- **THEN** the answer names that tool with the arguments its own declaration carries and its signature, and names the
  candidates it passed over

#### Scenario: A tool no catalog group carries is still reached

- **WHEN** the question names by its whole name a tool the process reports that no catalog group carries
- **THEN** the answer names that tool with its documentation and signature, and no tool the question did not name
  stands in its place

#### Scenario: Part of a name reaches nothing by the name reading

- **WHEN** the question names only a plain word of a tool's name that carries no `__` separator
- **THEN** the name reading scores no tool by that word alone, and the answer stands on the work words it reached

#### Scenario: A namespace-prefixed or suffixed form reaches the tool

- **WHEN** the question names a tool by a namespace-prefixed form or a `__`-suffixed form of its name
- **THEN** the answer names that tool with its documentation and signature, and names the candidates it passed over

### Requirement: The work of writing a standing rule reaches the rules tool

A catalog group the finding answer ranks from SHALL carry the rules tool, its work stated as writing one standing
rule into a rules text. A question of that work SHALL name the rules tool among the tools the answer shows.

#### Scenario: The work is asked in words

- **WHEN** a run asks the finding answer how to write one standing rule into a rules text
- **THEN** the answer names the rules tool with the arguments its own declaration carries

#### Scenario: The catalog line names only declared arguments

- **WHEN** the composed catalog prints the group's line
- **THEN** the line names no argument the rules tool's own declaration does not carry

### Requirement: The finding answer reaches a catalog group

The workbench SHALL reach a catalog group when the question names that group by its work, and SHALL name the group's
tools with their signatures or an index of them. A group the catalog does not carry SHALL still be reached.

#### Scenario: A catalog group is reached by its work

- **WHEN** a run asks the finding answer for a catalog group by its work
- **THEN** the answer names the group's tools with their signatures, or an index of them, and names the candidates it
  passed over

#### Scenario: A group is reached in another spelling

- **WHEN** a run asks the finding answer for a catalog group, written in any spelling
- **THEN** the answer reaches that group and names its tools with their signatures

#### Scenario: No group fits the question

- **WHEN** the question names a catalog group the process does not carry
- **THEN** the answer says no group fits and names the candidates its reading reached and did not show

### Requirement: The standing text says the session does not see all the tools

The standing text a run is greeted with SHALL state that the tools the session was shown are not all the tools the
machine carries, and that a tool missing from the session's declared list is not a tool the machine does not carry:
the finding answer is asked for it before any refusal or substituted call stands. It SHALL NOT carry counts of
tools, and it SHALL name no tool the session is not shown.

#### Scenario: The sentence stands in the composed greeting

- **WHEN** the standing text is composed for a session of the script-only mode
- **THEN** it carries the sentence beside the finding route, saying the session's list is not the whole surface of
  the machine and that a tool missing from it is searched for before any refusal

#### Scenario: No count travels with the sentence

- **WHEN** the standing text carries the sentence
- **THEN** no measured figure of the machine's tool surface travels in that text, and no tool the session is not
  shown is named by it

### Requirement: The finding answer reads a question in any script

The finding answer SHALL cut a question into terms that survive in any script - the cut keeps the letters and digits of every script and splits on everything else - at every site that reads a question's words, and the BM25 ranker's tokenizer SHALL keep the same cut. A question no reported tool answers is met with the no-tool answer that names bash as the last resort; the refusal that no work was named stands only for a question carrying no rankable term at all.

#### Scenario: A Cyrillic question names work a tool carries

- **WHEN** a question written in Cyrillic carries a term a reported tool's own description carries in the same script, or a tool word in any script
- **THEN** the answer ranks the tools whose text carries those terms, up to three with their declarations

#### Scenario: A Cyrillic question no tool answers

- **WHEN** a question written in Cyrillic names work no reported tool answers
- **THEN** the answer names no tool, weighs the request against the surface it read and names bash as the last resort - it does not refuse as a question that names no work

#### Scenario: An English question keeps its ranking

- **WHEN** a question in Latin script ranks tools the way it ranked before this requirement
- **THEN** the same tools answer in the same order, and the guard over the English readings stands green
