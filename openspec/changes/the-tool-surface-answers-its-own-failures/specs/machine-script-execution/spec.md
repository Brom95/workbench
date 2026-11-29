## ADDED Requirements

### Requirement: A script call that never started is answered with the shape that broke

The machine SHALL answer a script call that never parsed with one line beside the parser's own text, naming the
shape that broke and the cheaper way to hand the same text over. The line is added at the result boundary and
speaks only where no work ran: a script that ran and faulted, a call that answered, and a parser message quoted
inside a living answer are left exactly as they arrived.

#### Scenario: A script that never parsed is answered with the shape and the cheaper form

- **WHEN** a script call comes back carrying the wrapper's own failure prefix and a parser's complaint
- **THEN** the answer carries the parser's text and one line added by the workbench naming the shape that broke the script and the way to hand the text over that cannot break it
- **AND** the journal names the call it advised

#### Scenario: A script that ran, faulted, or answered is left alone

- **WHEN** a script call comes back having run - a runtime fault, a refused argument, or an answer - or a parser message travels inside an answer that ran
- **THEN** the answer is passed as it arrived, with no line added
