# Candidate rules measured against the standing text (row 4.1 of the-rules-and-tools-are-measured-then-cut)

These lines are the candidates the arms gate compares with the rules text standing now. They are written so a run can act on them and a check can tell whether one was obeyed.

- Before writing code, name the step it stands on, in this order: whether the thing is needed at all; whether something in this file or unit already does it; whether the language's own library or the platform does it; whether a dependency already installed here does it; whether one line does it; and only after those, write the least that works. A run that writes a second helper for what a helper in the same checkout already does has broken this rule.
- A validation, a permission decision, a size or time limit, and a write that outlives the run are never cut for brevity. Carry them in full, or say in plain words that they are not carried.
- A signature, a column name, or an index is not a safety feature. Reach data through a call that owns it, and name the call that would have to be changed to reach it another way.
- Every limit, default, and threshold names where its value came from: a figure measured in this repository, a requirement it carries, or a field the operator sets. A number with no named source is refused, and the run says what it would have to measure to name one.
