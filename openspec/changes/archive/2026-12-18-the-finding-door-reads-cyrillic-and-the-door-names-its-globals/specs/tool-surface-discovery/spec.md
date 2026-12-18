# tool-surface-discovery

## ADDED Requirements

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
