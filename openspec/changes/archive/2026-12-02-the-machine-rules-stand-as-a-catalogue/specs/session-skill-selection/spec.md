## ADDED Requirements

### Requirement: The reading that names a situation carried twice reads both live rules texts

The workbench SHALL look for a situation named by more than one route line across both live rules texts it composes - the reader's own text and the machine rules text - and SHALL name the duplicated situation with each line that carries it. A route line of either text counts, and a line of one text is compared with the lines of the other as well as with the lines of its own.

#### Scenario: One situation is routed once in each text

- **WHEN** a situation of the run's work is named by a route line of the reader's text and by a route line of the machine text
- **THEN** the reading names the situation and both lines, and the standing text is not sent with the situation carried twice

#### Scenario: The two catalogues name disjoint situations

- **WHEN** every situation of the run's work is named by exactly one route line across both texts
- **THEN** the reading answers no duplicate
