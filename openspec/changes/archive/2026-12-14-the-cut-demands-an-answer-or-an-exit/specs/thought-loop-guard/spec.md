# Spec Delta

## MODIFIED Requirements

### Requirement: The cut generation restarts with words saying the model looped

After a cut, the guard SHALL send the model words saying its generation was cut because the model repeated the same thought, SHALL demand an answer or an exit from the loop - the model gives an answer to the reader, or it leaves the loop by a named act: a different approach, a named blocker, or a finished answer - and SHALL start the run again so the work continues. The demand stands for every kind of detection: tail, filler and declaration.

#### Scenario: The restart names the loop

- **WHEN** a generation was cut by the guard and its restart budget stands
- **THEN** the model receives words saying it looped, the words demand an answer to the reader or an exit from the loop, the run starts again, and the model carries the work on with an answer or with an exit

#### Scenario: The declaration restart demands the act that ends it

- **WHEN** a cut stands on the model's own declaration and its restart budget stands
- **THEN** the words say the declaration is not the work, demand the act that ends it - an answer or an exit - and the run starts again

### Requirement: The guard's restarts are bounded per user turn

The guard SHALL bound the cuts and restarts it makes for one user turn. When the budget is spent and the model loops again, it SHALL cut the generation once, SHALL tell the model once that it must answer the reader or leave the loop, and SHALL tell the reader that the budget is spent and the run stands. A loop after that telling cuts nothing and leaves the run to the reader's word.

#### Scenario: The budget spent

- **WHEN** the model loops again in the same user turn after the guard's restarts are spent
- **THEN** the generation is cut once, the model is told once to answer the reader or leave the loop, and the reader is told that the budget is spent

#### Scenario: A loop after the telling runs to the reader

- **WHEN** the model loops again after the guard's budget-spent telling
- **THEN** the guard cuts nothing and restarts nothing, and the run is left to the reader's word