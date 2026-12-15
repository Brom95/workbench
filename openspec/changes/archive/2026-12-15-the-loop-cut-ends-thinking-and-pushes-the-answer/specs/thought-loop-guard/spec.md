## MODIFIED Requirements

### Requirement: The cut generation restarts with words saying the model looped

After a cut, the guard SHALL send the model words saying its generation was cut because the model repeated the same thought, SHALL demand an answer to the reader rather than naming a row of work, SHALL turn the session's thinking off so the restart generates the answer instead of re-entering the thinking that looped, and SHALL start the run again so the answer is produced. The demand stands for every kind of detection: tail, filler, chain and signature.

#### Scenario: The restart names the loop

- **WHEN** a generation was cut by the guard and its restart budget stands
- **THEN** the model receives words saying it looped, the words demand an answer to the reader, the session's thinking is turned off, the run starts again, and the answer is generated without the thinking that looped

#### Scenario: The thinking level is turned back on after the answer

- **WHEN** the run that follows the cut settles
- **THEN** the session's thinking level is turned back on to the level it stood at before the cut