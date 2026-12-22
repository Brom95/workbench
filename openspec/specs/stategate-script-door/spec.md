# stategate-script-door Specification

## Purpose

The script door as its own extension, pi-stategate. It carries the codemode tool a repl session is handed, the persistent REPL
runtime it runs on, the loadout carrier that leaves the door the session's only declaration, the run-start mode
handling, the script-call advices, and the teaching the session's text carries for the door. Each requirement here
stands with the workbench installed and each stands without it.

## Requirements

### Requirement: The codemode settings block names a repl mode

The settings value `codemode.mode` SHALL accept `repl` beside `on` and `only`. A session whose settings name
`repl` SHALL be handed one door named `codemode` that runs the script in a persistent REPL, and pi's built-in
codemode SHALL stand disabled for that session. A session named `on` or `only` SHALL receive the built-in door
untouched.

#### Scenario: The settings name repl

- **WHEN** settings.json holds `codemode.mode: "repl"`
- **THEN** the session is handed the persistent REPL door under the tool name `codemode`, and the built-in codemode
  stands disabled for the session

#### Scenario: The settings name on or only

- **WHEN** settings.json holds `codemode.mode: "on"` or `"only"`, or the value is absent
- **THEN** the session receives the built-in codemode door as it stands today, and no REPL process is started

#### Scenario: The installer keeps the two settings in step

- **WHEN** the pi-stategate installer runs while the mode is `repl`
- **THEN** the agent home's extensions carry `-builtin:codemode`, and when the mode leaves `repl` that entry is
  removed again and no other setting in the file is touched

### Requirement: pi-stategate registers the door it hands the session

Under mode repl the extension SHALL register one tool named codemode - the door - that runs the script in the
persistent REPL, and the session SHALL be shown that door as its script door. The mode is a setting and is not
answerable while an extension loads, so the extension SHALL read it where it is answered and put the door up there;
a reading that answers nothing waits for the next. Under on or only it SHALL register no REPL door, and pi's built-in
SHALL keep the session.

#### Scenario: A repl session is shown the door

- **WHEN** the session's settings name repl and the session's first run begins
- **THEN** one tool named codemode stands registered as the session's script door

#### Scenario: A mode that is not yet answered puts no door up

- **WHEN** the extension loads and the harness has not answered this session's mode
- **THEN** no door is put up on that reading, and the next reading decides

#### Scenario: An on or only session keeps the built-in door

- **WHEN** the session's settings name on or only
- **THEN** the extension registers no REPL door and pi's built-in codemode keeps the session

#### Scenario: The registration is read back from the host's registry

- **WHEN** the door is put up
- **THEN** the journal names how many names the host's registry holds and says whether it carries codemode

### Requirement: The REPL keeps its state in an isolated child process

The REPL SHALL run in a child process isolated from the extension's process, with the Node.js runtime, top-level
await, and state preserved across calls of one session. The REPL SHALL be reset when the working directory changes,
when its environment configuration changes, and when its memory bound is exceeded, and a reset SHALL be answered
with a notice that names the reason. One call SHALL be bounded by a timeout the call or the settings name.

#### Scenario: State survives between turns

- **WHEN** one call defines a value and a later call in the same session reads it
- **THEN** the later call sees the value, and no re-declaration is needed

#### Scenario: The working directory changes under the session

- **WHEN** a call arrives whose working directory differs from the one the running REPL was spawned in
- **THEN** the REPL is reset, the notice names the change, and the new REPL runs in the new directory

#### Scenario: The memory bound is exceeded

- **WHEN** a call pushes the REPL over its memory bound
- **THEN** the REPL is reset, the answer carries the notice, and the next call runs in a fresh REPL

### Requirement: The cell's tool calls reach the host through the session's tool pipeline

A tool call a REPL cell makes SHALL run through the session's tool pipeline with the hooks the session's tools
carry, and SHALL be recorded on the call's result, so the journal and the event hooks name it as they name the
built-in door's nested calls.

#### Scenario: A cell reads a file through the host

- **WHEN** a cell calls the host's read tool
- **THEN** the call runs through the session's tool pipeline and the cell receives the file's text

#### Scenario: The cell's nested call is recorded

- **WHEN** a cell makes a tool call under the door
- **THEN** the call is recorded on the result and the session's event hooks name it

### Requirement: Under repl the model is shown the door alone

Under mode repl the session SHALL show the model the codemode door as its only tool declaration: the declarations of
the session's direct tools SHALL leave the model's request, and those tools SHALL stay reachable through the door's
nested calls.

#### Scenario: A repl session's request carries the door alone

- **WHEN** the session's settings name repl and the loadout is prepared
- **THEN** the codemode door's declaration stands in the request and the direct tools' declarations are hidden

#### Scenario: A hidden tool stays reachable through the door

- **WHEN** a repl cell calls a tool whose declaration the loadout hid
- **THEN** the call runs through the door and the cell receives the result

### Requirement: The door stands in the set the harness declares

Registering a tool is not declaring it. Under mode repl the extension SHALL put its own door into the set of tools
the harness declares to the model, because the built-in that takes this step under `only` stands disabled for a
repl session. It SHALL read that set back after the call and SHALL say in the journal whether the door stands in it,
for the harness reports success for a declared name it drops.

#### Scenario: A repl session's declared set carries the door

- **WHEN** a repl session begins with a declared set that names no script door
- **THEN** the extension's door stands in that set, read back after the call

#### Scenario: A harness that cannot change the declared set is answered in the journal

- **WHEN** the harness offers no call to change the declared set
- **THEN** the journal says the extension could not put its door in and that the session is left without a callable door

### Requirement: The model-side finding call stays withdrawn in the script-only mode

A session in the script-only mode MUST have the model-side tool-finding call taken out of the tools it is declared,
because every tool that call would load is already callable from a script. The withdrawal stands on the mode rule
alone; no reading is run to price the two routes, and the text a run is handed names the mode without a count.

#### Scenario: A script-only session is handed the withdrawal

- **WHEN** a session in the script-only mode is handed the text that names the tools it was not shown
- **THEN** the text says the finding call is withdrawn by the mode rule and names no reading and no count

#### Scenario: A run asks for the call to stay declared

- **WHEN** a run asks for the finding call to stay declared
- **THEN** the call stays in the declared set, and the machine's own journal names the switch that asked for it

### Requirement: The withdrawn-call sentence states the state without the session's tool counts

The run-start text MUST state which state it measured - the call declared and taken out, the call declared while the
harness answers no call to change the set, the call not declared at all, or the call kept by the measurement switch -
and MUST say, from the declared set of that session, whether it names the call. It SHALL NOT carry counts of the
tools the process reports and SHALL NOT start a reading of the session's own surface to answer.

#### Scenario: The sentence is composed after a change to the declared set

- **WHEN** the run-start text is composed after a change to the declared set
- **THEN** the sentence names which state was measured and whether the declared tools name the call, and carries no
  tool counts beside it

### Requirement: The script door carries the calls the machine's rules name

The one tool declaration a script-only session is given SHALL describe the tool it is, the call form a script writes
for it, and the calls the machine's standing rules name - filled from the live rules text where one stands, and from
the door's own composed description under repl, where no second copy of the shape exists. Where no standing text is
composed, the declaration carries the shape's summary and names no catalog.

#### Scenario: The door's description is filled from the standing rules

- **WHEN** the script door's description is composed for a session whose machine rules text names calls
- **THEN** the declaration names those calls and no tool the rules text does not name

#### Scenario: The extension stands without a rules text

- **WHEN** the door's description is composed on a machine that holds no standing rules text
- **THEN** the declaration carries the shape's summary, and no catalog and no invented call stands in it

### Requirement: A run that writes its call as text is answered inside the run

A session that writes its calls from a script - under `only` and under `repl` alike - SHALL be answered inside
the run when it writes harness call markup as text instead of making the call, for any tool name, whether the markup fills the answer or
sits inside an answer. The answer SHALL name the call and the form the script reaches it in, and SHALL name no form
for a name the session's script does not declare.

#### Scenario: A repl run writes a call as text

- **WHEN** a repl session's run writes a whole tool call as text and makes no call
- **THEN** the run is answered inside the run, naming the call and the form its script reaches it in

#### Scenario: Harness markup inside an answer is corrected

- **WHEN** a repl session's answer carries harness call markup inside prose and makes no call for it
- **THEN** the run is answered inside the run before the bridge can strip the markup

#### Scenario: An error result does not hide written markup

- **WHEN** a repl session's answer carries harness call markup and its tool result is an error
- **THEN** the run is answered inside the run

#### Scenario: The session's one standing declaration is not a hidden call

- **WHEN** a repl session writes a call of a tool in its declared set, including `codemode` or `container`, and makes no call
- **THEN** the run is answered inside the run because the standing declaration is not a hidden call, naming the call and the form its script reaches it in

#### Scenario: Bracket markup with valid arguments is corrected

- **WHEN** an assistant answer carries bracket-shaped harness call markup with valid arguments and makes no call
- **THEN** the run is answered inside the run and asks for one continuation

#### Scenario: Bracket markup with malformed arguments is corrected

- **WHEN** an assistant answer carries bracket-shaped harness call markup with malformed arguments and makes no call
- **THEN** the run is answered inside the run and asks for one continuation

#### Scenario: A non-completed outcome does not hide written markup

- **WHEN** a repl session's answer carries harness call markup, no tool call ran, and its tool result outcome is not completed
- **THEN** the run is answered inside the run before the bridge can strip the markup

#### Scenario: A written name is read through either separator

- **WHEN** a written call names a tool through the dotted shape the doors teach or the underscored shape the bridge's
  protocol writes
- **THEN** both read as the same tool, and the answer names its form

### Requirement: A script call that never started is answered with the shape that broke

The extension SHALL answer a script call that never parsed with one line beside the parser's own text, naming the
shape that broke and the cheaper way to hand the same text over. The line is added at the result boundary and speaks
only where no work ran: a script that ran and faulted, a call that answered, and a parser message quoted inside a
living answer are left exactly as they arrived.

#### Scenario: A script that never parsed is answered with the shape and the cheaper form

- **WHEN** a script call comes back carrying the wrapper's own failure prefix and a parser's complaint
- **THEN** the answer carries the parser's text and one line added by the extension naming the shape that broke the
  script and the way to hand the text over that cannot break it
- **AND** the journal names the call it advised

#### Scenario: A script that ran, faulted, or answered is left alone

- **WHEN** a script call comes back having run - a runtime fault, a refused argument, or an answer - or a parser
  message travels inside an answer that ran
- **THEN** the answer is passed as it arrived, with no line added

### Requirement: A call refused for its argument shape is answered with the accepted shape

The extension SHALL answer a script call whose answer carries a tool call the machine refused for its arguments with
one line naming that tool's accepted argument names and its declared action words, read from the process's own
declaration. The line SHALL speak only where no tool work ran, and SHALL NOT restate what the answer already says.

#### Scenario: A call names an action the tool does not accept

- **WHEN** a script's answer carries a refusal naming the action words the tool accepts for the call the script wrote
- **THEN** the answer carries one added line naming that tool's accepted argument names and action words, and the run
  needs no second call to learn them

#### Scenario: A refusal quoted inside an answer that did work

- **WHEN** the answer belongs to a script that ran and faulted, or quotes a refusal inside a living answer
- **THEN** no line is added and the answer stands as it arrived

### Requirement: A tool name the process does not report is answered with the finding result

The extension SHALL answer a script call whose answer carries a tool name the process does not report with the
finding answer's own result for that name - up to three fitting tools with their arguments and descriptions, or the
plain statement that no tool fits and the work goes to `bash`. It SHALL NOT name a tool the finding answer did not
name; where the process reports no finding tool, no result is composed and the answer stands as it arrived.

#### Scenario: A script reaches for a name that is not there

- **WHEN** a script's answer carries the text of a tool name the process does not report
- **THEN** the answer carries beside it the finding result for that name, naming up to three tools with their
  arguments and their descriptions or naming `bash`

#### Scenario: Nothing fits the name the run wrote

- **WHEN** the name the run wrote matches no tool the process reports
- **THEN** the added text says no tool fits and names `bash`, and guesses no near name

#### Scenario: The process reports no finding tool

- **WHEN** a script's answer carries a tool name the process does not report and the process reports no finding tool
- **THEN** no finding result is composed, and the answer stands as it arrived

### Requirement: The REPL carries a persistent package directory

A repl session's door SHALL run its REPL with one persistent env directory under the agent home, and a package
installed into that directory SHALL stand across the REPL's resets and across sessions, importing bare from the cell.

#### Scenario: The default deps name the directory

- **WHEN** the default deps are read for a repl session
- **THEN** the env directory provider answers one directory under the agent home

#### Scenario: A package installed under the directory outlives the REPL

- **WHEN** a cell installs a package under the env directory, the REPL resets, and a fresh REPL imports the package
- **THEN** the import resolves from the env directory and the cell receives the package's own export

### Requirement: The door answers a second call by waiting for the first

A call that arrives at a repl session's door while the session's REPL runs another cell SHALL join the session's
queue and SHALL run in the same REPL when the active cell settles, seeing the state that cell left. The door SHALL
NOT answer a waiting call with a refusal, and each call's timeout SHALL bound its own execution and not the wait
before it.

#### Scenario: Two calls of one turn

- **WHEN** a session sends a second codemode call while the first still runs
- **THEN** the second waits, runs in the same REPL after the first, sees the state the first left, and neither
  answer carries a busy refusal

#### Scenario: The runtime closes while a call waits

- **WHEN** the runtime is closed while a call stands queued
- **THEN** the waiting call answers the closed-runtime error

### Requirement: The door honours the cell's options line

The door reads a repl cell's first line: a `// @options:` marker's `timeout_ms` SHALL reach the runtime as that
call's timeout. The door carries the one field it honours and SHALL refuse a marker it cannot honour - naming
another door's field, carrying malformed JSON, or carrying a timeout outside a positive integer up to the runtime's
bound - with a refusal naming the marker's shape, and no cell runs.

#### Scenario: A cell names its wait

- **WHEN** a repl cell's first line carries `// @options: {"timeout_ms": 86400000}`
- **THEN** the runtime arms that call's timeout at 86400000 ms and the cell runs under it

#### Scenario: A marker names a field of another door

- **WHEN** a cell's marker carries `max_output_tokens`
- **THEN** the call answers the refusal naming the one field the door carries, and no cell runs

#### Scenario: A malformed marker

- **WHEN** a cell's first line carries a `// @options:` line whose JSON is malformed
- **THEN** the call answers the refusal naming the marker's shape, and no cell runs

### Requirement: The stateful tools are the foundation the runtimes stand on

The extension SHALL carry stateful tools - bash, python, js - each a persistent, configurable execution environment
created with configuration (cwd, parameters) and usable across calls. They SHALL share one persistent-environment
core: spawn and keep a child, a FIFO queue, the per-cell timeout, a memory watch that resets on the bound, and
output framing. The codemode runtimes SHALL be initialised lazily from the same code and the same procedures.

#### Scenario: A stateful tool stands across calls

- **WHEN** a stateful tool is configured with a cwd and used across calls
- **THEN** each call runs in the same persistent environment and sees the state the previous call left

#### Scenario: A runtime is initialised lazily from the stateful tool's code

- **WHEN** the first cell of a runtime arrives
- **THEN** the door lazily initialises that runtime's stateful tool and runs the cell in it, using the same code and
  procedures

### Requirement: The door carries an optional runtime argument

The codemode door's execute takes an optional `runtime` field naming the language the cell speaks: `js` by
default, `python`, `bash`. The door SHALL dispatch the cell to a persistent child of that runtime. An unknown
runtime SHALL answer a refusal naming the allowed values.

#### Scenario: A python cell runs in a python child

- **WHEN** a cell is sent with `runtime: "python"`
- **THEN** the door lazily initialises the python stateful environment and the cell's source is execed in its
  persistent namespace, and the answer comes back in the door's shape

#### Scenario: A bash cell runs in a bash child

- **WHEN** a cell is sent with `runtime: "bash"`
- **THEN** the door lazily initialises the bash stateful environment and the cell's source runs as a command in the
  persistent shell, and the answer comes back in the door's shape

#### Scenario: An unknown runtime is refused

- **WHEN** a cell is sent with a runtime the door does not carry
- **THEN** the door answers a refusal naming `js`, `python`, `bash` and runs no cell

#### Scenario: An unavailable runtime is refused by name

- **WHEN** a cell names a runtime whose interpreter or shell is not on the machine's PATH
- **THEN** the door answers a refusal naming the missing runtime and runs no cell

### Requirement: Each runtime is a persistent child with its own state

The door SHALL hold at most one persistent child per runtime per session. A cell's state SHALL stand in that
runtime's child across calls. Calls to the same runtime SHALL chain FIFO; calls to different runtimes SHALL run in
parallel.

#### Scenario: A python variable stands across cells

- **WHEN** a python cell declares a variable and a later python cell reads it
- **THEN** the later cell reads the variable the earlier cell left

### Requirement: Non-JS runtimes carry no tool bridge

A python or bash cell SHALL NOT carry the tool bridge, the discovery globals, or the images. The js runtime SHALL
stand as it stands: bridge, discovery, images, the `@options` marker.

#### Scenario: A python cell reaching for tools finds nothing

- **WHEN** a python cell references the tool bridge
- **THEN** the cell errors naturally - the global is not there

#### Scenario: The js runtime keeps its bridge

- **WHEN** a JS cell calls a host tool through the bridge
- **THEN** the call answers as it answers today

### Requirement: The python runtime carries a persistent venv

The python environment SHALL run under a virtual environment created on first use, under the env directory, the
symmetrical stand of the node `$REPL_ENV` directory. A package installed with pip under it SHALL stand across
resets and sessions and import bare.

#### Scenario: A python package stands across sessions

- **WHEN** a python cell installs a package with pip and a later session's python cell imports it
- **THEN** the import answers bare, from the persistent venv

### Requirement: The limits and the marker are shared

The memory bound, the per-cell timeout, the `@options` marker and its refusal shapes SHALL stand across every
runtime.

#### Scenario: The marker's timeout cuts a python cell

- **WHEN** a python cell carries a `@options` marker with a `timeout_ms` and the cell overruns it
- **THEN** the cell is cut at the named bound and the cut names the bound and the preserved state

### Requirement: The session's text carries the repl door's description

The text a repl session is greeted with SHALL name the door's call shape, its memory bound and its per-cell timeout,
and SHALL name no guarded write surface: the description promises what the runtime holds. The door's own description
stands filled from the same reading, so no second copy of the shape exists.

#### Scenario: A repl session reads its door's description

- **WHEN** the session's text is composed for a repl session
- **THEN** it names the call shape, the memory bound and the per-cell timeout, and carries no sentence promising a
  guarded surface

#### Scenario: The door's description is filled from the same reading

- **WHEN** the codemode door under repl composes its own description
- **THEN** it carries the same sentences the session's text carries for the door

### Requirement: The session's text teaches the cell to hold its own processes

The text a repl session is greeted with SHALL teach that a process the cell spawns - a shell, an interpreter, a
worker - stands in a variable the REPL keeps between calls, SHALL say a reset clears the held processes with its
notice, and SHALL name the wiring a held process needs as one pattern. The built-in door's variant carries no such
teaching: a built-in codemode script runs stateless per call in the sandbox.

#### Scenario: A repl session reads the teaching

- **WHEN** the session's text is composed for a repl session
- **THEN** it names the held-process capacity, the reset's clearing of it, and the wiring pattern

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the session's text is composed for an on or only session
- **THEN** it carries no sentence teaching the held-process capacity

### Requirement: The session's text names the persistent package directory

The text a repl session is greeted with SHALL name the env directory in one sentence, and that a package installed
under it stands across resets and sessions. The built-in door's variant SHALL carry no such sentence.

#### Scenario: A repl session reads the teaching

- **WHEN** the session's text is composed for a repl session
- **THEN** it names the env directory and that packages installed under it stand across resets and sessions

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the session's text is composed for an on or only session
- **THEN** it carries no sentence naming the env directory

### Requirement: The session's text names the queueing of calls

The text a repl session is greeted with SHALL name that the calls of one turn run one after the other in the same
REPL. The built-in door's variant SHALL carry no such sentence.

#### Scenario: A repl session reads the teaching

- **WHEN** the session's text is composed for a repl session
- **THEN** it names that the calls of one turn run one after the other in the same REPL

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the session's text is composed for an on or only session
- **THEN** it carries no sentence naming the queueing

### Requirement: The session's text teaches the cell's options line

The text a repl session is greeted with SHALL teach the `// @options:` marker beside the bound it names. The
built-in variant stays as it stands.

#### Scenario: A repl session reads the marker teaching

- **WHEN** the session's text is composed for a repl session
- **THEN** it teaches the marker beside the bound it names, and the built-in variant stays as it stands

### Requirement: The door's teaching routes stateful work to its runtime

The text a repl session is greeted with SHALL state the route stateful work takes: a shell step that runs once and
is bounded and recorded by the machine goes to the machine's shell tool, and work that keeps its working directory,
its environment or its state between calls goes to a cell of the runtime that holds it - a `cd` in a bash cell
stands once, and a variable in a python cell stands across cells. The built-in door's variant carries no such
routing: its door runs stateless per call.

#### Scenario: A repl session reads the routing

- **WHEN** the session's text is composed for a repl session
- **THEN** it names the machine's shell tool for a one-off bounded step and the runtime cell for work that keeps
  its working directory, its environment or its state between calls

#### Scenario: A built-in session carries no routing

- **WHEN** the session's text is composed for an on or only session
- **THEN** it carries no sentence routing work to a runtime cell

### Requirement: The script door stands without the workbench

A session running with pi-stategate installed and the workbench not installed SHALL be handed the door under repl,
its teaching in the session's text, and its advices on the script calls; nothing the door does SHALL wait on a tool
or a reading of the workbench.

#### Scenario: A repl session runs with the extension alone

- **WHEN** a session under mode repl runs on a machine where the workbench is not installed
- **THEN** the door is registered, a cell runs through it, and the session's text carries the door's teaching

### Requirement: The workbench stands without the script door

With the workbench installed and pi-stategate not, the workbench SHALL register no door, hide no declaration of the
session, and send no mode notice; the session's tool surface stands as the harness itself declares it, and the
workbench's own tools, rules and planning pipeline keep working.

#### Scenario: The workbench alone registers no door

- **WHEN** the workbench loads on a machine where pi-stategate is not installed
- **THEN** no tool named codemode is registered by the workbench and no declaration leaves the request because of it

#### Scenario: The workbench's own surface keeps working

- **WHEN** a session runs with the workbench alone and asks one of its own tools
- **THEN** the call runs and answers as it answers today

### Requirement: A bash call that finished is answered with the repl runtime

Under mode repl, when a script's answer carries a bash call that finished, the extension SHALL add one line naming
the preconfigured bash runtime. The line SHALL be added at the result boundary and SHALL leave the call and its
original result unchanged; it SHALL NOT block or re-run the call.

#### Scenario: A bash call that finished carries the runtime reminder

- **WHEN** a repl cell calls bash and the answer carries the command's stdout, stderr or exit
- **THEN** one line beside that answer names the preconfigured bash runtime and the persistent runtime route

#### Scenario: The bash call and its result stand

- **WHEN** the bash call finished or faulted
- **THEN** the call and its original stdout, stderr and exit stand as they arrived, and no second call is made

#### Scenario: A bash call that ran is not a parse refusal

- **WHEN** a bash call ran and its answer carries a runtime fault or a result
- **THEN** no parse-refusal advice is added for it

#### Scenario: A non-repl session carries no repl reminder

- **WHEN** a bash call runs in a session whose settings name `on` or `only`
- **THEN** no repl-runtime reminder is added

### Requirement: A bash call that runs python is answered with the python tool

Under mode repl, when a script's answer carries a bash call that runs `python` or `python3`, or a js cell reaches
python through bash, the extension SHALL add one line naming the python tool and the script call that runs it. The
line SHALL leave the bash call, its output and its exit unchanged.

#### Scenario: A bash call runs python3

- **WHEN** a repl cell's bash command runs `python3`
- **THEN** the answer names the python tool with its `code` and `timeout` arguments and leaves the bash result unchanged

#### Scenario: A js cell reaches python through bash

- **WHEN** a js cell tries to reach python through bash
- **THEN** the answer names the python tool as the tool route and leaves the bash result unchanged

#### Scenario: No python tool is reported

- **WHEN** the process reports no python tool
- **THEN** the answer names the finding answer instead of inventing a python tool, and the bash call and its result stand

#### Scenario: A non-repl python-through-bash call carries no repl reminder

- **WHEN** a bash or js cell reaches python through bash in a session whose settings name `on` or `only`
- **THEN** no python-tool reminder is added

### Requirement: The repl teaching names the bash runtime and python tool routes

Under repl, the script door's teaching SHALL name the preconfigured bash runtime for shell calls and the python
tool for Python source. The built-in script-only variant SHALL carry neither reminder, and no teaching line SHALL
block a call or its result.

#### Scenario: The repl door teaches both routes

- **WHEN** the repl door's teaching is composed
- **THEN** it names the bash runtime for bash calls and the python tool for Python source

#### Scenario: The built-in variant carries no repl reminder

- **WHEN** the built-in script-only variant's teaching is composed
- **THEN** it carries no bash-runtime or python-tool reminder

### Requirement: A bracket-shaped call written as text is answered inside the run

A session that writes its calls from a script SHALL recognize bracket-shaped harness call markup as a call written as text, whether its arguments are valid or malformed. The run SHALL answer inside the run, naming the call and the form its script reaches it in, and SHALL request one continuation; recognition SHALL NOT depend on argumentsError or provider error text.

#### Scenario: Bracket markup with malformed arguments

- **WHEN** an assistant answer carries bracket-shaped harness call markup and its arguments are malformed
- **THEN** the run is answered inside the run and asks for one continuation

#### Scenario: Bracket markup with valid arguments

- **WHEN** an assistant answer carries bracket-shaped harness call markup and no tool call ran
- **THEN** the same correction is made because the call reached the chat as text

### Requirement: Ordinary assistant text remains untouched

An assistant answer without harness call markup SHALL remain untouched.

#### Scenario: Prose without call markup

- **WHEN** an assistant answer is ordinary prose without harness call markup
- **THEN** no correction and no continuation are requested

### Requirement: The built-in script-only session's text carries the generic call shape

Under mode `only`, pi-stategate SHALL patch the session's text with the generic call-shape part: the script body, the call form, failure and bound behavior, the globals a script holds, what a failed script leaves behind, and the memory bound. It SHALL name no tool besides the file-reading call, the finding answer and the base calls. The workbench SHALL compose no call-shape part.

#### Scenario: A built-in only session reads the generic call shape

- **WHEN** the session's settings name `only` and the request text is composed
- **THEN** pi-stategate's teaching block carries the script body, call form, globals, failure behavior and memory bound, and names no third tool

#### Scenario: An on session gets no stategate call-shape patch

- **WHEN** the session's settings name `on`
- **THEN** pi-stategate adds no generic call-shape block and leaves the built-in session text untouched

#### Scenario: A repl session keeps its own description

- **WHEN** the session's settings name `repl`
- **THEN** the teaching block carries the repl door's description and no second generic built-in-only copy

#### Scenario: The workbench composes no call-shape part

- **WHEN** the workbench standing prompt is composed for any measured mode
- **THEN** it carries its rules blocks and no codemode/repl call-shape part, and pi-stategate owns the part

### Requirement: REPL discovery carries complete tool declarations

The script door SHALL expose the tools it reports to `searchTools` and `api` with each tool's description, argument names, declared action words and parameter schema. A declaration the process did not report SHALL not be invented.

#### Scenario: A script asks discovery for a reported tool
- **WHEN** a REPL script calls `searchTools` or `api` for a tool whose declaration the process reports
- **THEN** the answer carries the reported description, arguments, action words and parameter schema

#### Scenario: A reported tool has no parameter schema
- **WHEN** the process reports a tool without a parameter schema
- **THEN** discovery names the tool without claiming a schema it does not carry

### Requirement: An unchanged REPL catalog is synchronized once

A persistent REPL SHALL reuse the catalog it already synchronized while the reported tool declarations are unchanged, and SHALL synchronize a changed declaration before the next cell runs. Call records, pending calls and cancellation SHALL remain isolated to their own cell.

#### Scenario: The next cell has the same declarations
- **WHEN** a persistent REPL receives another cell and the reported declarations are unchanged
- **THEN** the child is not sent the catalog again, and the earlier cell's call records are not carried into it

#### Scenario: A declaration changes between cells
- **WHEN** a reported tool's description, arguments, action words or parameter schema changes between cells
- **THEN** the next cell receives the changed catalog and discovery answers with it
