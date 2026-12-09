# machine-script-execution Specification Delta

## ADDED Requirements

### Requirement: The writing calls of one script over one file are settled in the order the script writes them

A script that writes one file through more than one writing call SHALL have those calls settled in the order it
writes them: every call is checked against the file the calls before it left. A call whose anchor an earlier call
of that script consumed SHALL be refused whole, naming its anchor and the read that would have prevented it, and
the file SHALL stand as the earlier call left it.

#### Scenario: Two writing calls of one script reach one file together

- **WHEN** a script sends two writing calls over one file at the same moment and the second call's anchor stands inside the region the first call replaces
- **THEN** the second call is refused whole, its anchor is named, and the file stands as the first call left it

#### Scenario: The calls of one script arrive one after another

- **WHEN** a script writes one file through several writing calls in sequence
- **THEN** every call is checked against the file the calls before it left, and the order costs the script nothing