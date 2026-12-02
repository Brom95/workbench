## REMOVED Requirements

### Requirement: The standing rules name the way to the tool catalog rather than the catalog
**Reason**:
 His word of 2026-12-01 is that the run is handed no catalog of tools - one finding step answers instead, and the composed run-start message carries 3807 characters today against the bound of 3800 in `units/workbench/mode-notice-catalog.test.mjs`.
**Migration**: "The finding answer names one tool or names bash", added by this change, states what a run asks when it needs a tool it was not shown.

### Requirement: A catalog line names the tool as the process that registers it reports it
**Reason**: the line only answers a catalog a run is no longer handed - the finding answer names one tool with its declaration instead.
**Migration**: the same added requirement carries the arguments and action words the line used to print.

### Requirement: The run is told what each way of finding a tool costs
**Reason**: Ranking three routes and pricing each of them describes a machine that hands a run a choice of lists. One answer replaces the choice, so the prices of the routes no longer stand in the standing text.
**Migration**: "The standing text names the finding route, cheap first", added by this change, keeps the order of the routes and drops their prices - his word of 2026-12-01 is that the machine uses the concrete tools and re-takes a figure only when it goes to optimise one.

## ADDED Requirements

### Requirement: The finding answer names one tool or names bash

The workbench SHALL answer a request for a tool the session was not shown with exactly one tool - its name, its argument names and its declared action words - or with the plain statement that no tool fits and the work goes to `bash`. The answer SHALL NOT be a list.

#### Scenario: A query fits one tool

- **WHEN** a run asks for the tool that answers a piece of work the session was not shown
- **THEN** the answer names that one tool with its arguments and its action words, and names the alternative it passed over

#### Scenario: No tool fits the work

- **WHEN** the work asked matches no tool the process reports
- **THEN** the answer says no tool fits and names `bash` as the way the work is done

#### Scenario: A query is too vague to answer

- **WHEN** a request names no work the machine can rank against its tools
- **THEN** the answer is refused naming what was missing, and no tool name is guessed

### Requirement: The standing text names the finding route, cheap first

The standing rules text a run is greeted with SHALL name the way to a tool the session was not shown as concrete calls, in the order of their price: `find_tool` or `searchTools` for a question, `describeTool` for one named tool, `ALL_TOOLS` last. It SHALL NOT name a catalog of tools beside them and SHALL NOT carry a measured size, window or count of those calls - a figure belongs to a measure a run re-takes when it means to optimise.

#### Scenario: The route is named as calls, cheap one first

- **WHEN** the standing rules name the way to a tool the session was not shown
- **THEN** they name the one-tool answer and the ranked answer first and `ALL_TOOLS` last, and name no catalog beside them

#### Scenario: No price stands in the standing text

- **WHEN** the standing rules name the finding route
- **THEN** no measured figure of a route travels in that text, and a run that wants one takes it from a measure

#### Scenario: The fallback is named with the answer

- **WHEN** the standing rules name what happens when no tool fits
- **THEN** they name `bash` in the same line as the finding answer, so the run reads the fallback before it reads a tool list it is no longer given
