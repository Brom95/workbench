## MODIFIED Requirements

### Requirement: What the workbench produced keeps its own home

The OpenSpec verbs SHALL keep their own tests, their own specifications and their own installed
package, and the kernel SHALL reach them through what they answer.

#### Scenario: A by-product is worked on

- **WHEN** a change works on an OpenSpec verb
- **THEN** it touches that by-product's own files and tests, and the kernel module is not among them