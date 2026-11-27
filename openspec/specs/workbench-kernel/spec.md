# workbench-kernel Specification

## Purpose

What the workbench is for on this machine, kept apart from the tools it built while doing it. It holds the machine rules text and the home that text lives in, composes the standing rules a run is greeted with, and reads the machine's own runs for the mistake that repeats. The verbs over this project's OpenSpec and the translator are its by-products: they keep their own tests, specifications and installed packages, and the kernel reaches them through what they answer.

## Requirements

### Requirement: The workbench kernel is the part that watches this machine's runs

The workbench SHALL hold its kernel - the machine rules text and the home it lives in, the composition of a run's
standing rules, and the reading of runs that turns a repeated mistake into a change - in a module that names no
OpenSpec verb and imports no verb code.

#### Scenario: A run changes what the kernel reads

- **WHEN** a change touches the rules text, its home, or the composition of the standing rules
- **THEN** the change lands in the kernel module and in the tests that guard it, and no file holding an OpenSpec
  verb is touched by it

#### Scenario: A verb reaches back into the kernel

- **WHEN** the code of an OpenSpec verb imports the kernel module
- **THEN** the guard names the import, because the split exists to keep a by-product from merging back into what
  produced it

### Requirement: What the workbench produced keeps its own home

The OpenSpec verbs and the translator SHALL keep their own tests, their own specifications and their own installed
package, and the kernel SHALL reach them through what they answer.

#### Scenario: A by-product is worked on

- **WHEN** a change works on an OpenSpec verb or on the translator
- **THEN** it touches that by-product's own files and tests, and the kernel module is not among them
