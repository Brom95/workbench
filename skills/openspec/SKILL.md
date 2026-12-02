---
name: openspec
disable-model-invocation: true
description: Use when a run works an OpenSpec change in this project - explore, propose, apply or archive - and
  needs the skills that carry those stages. This is the entry skill: it names each stage's skill by the full path
  of its file and opens none of them itself.
---

# OpenSpec work

The entry skill for OpenSpec work in this repository. It names the skills under it and opens none of them on its own.

## When this skill applies

A run stands in a repository holding an OpenSpec root and is working a change: exploring it, writing its artifacts,
working its rows, or archiving finished work.

## What following it consists of

1. Read the stage order and the gates between stages in
   `~/.pi/agent/packages/pi-workbench/skills/openspec-pipeline/SKILL.md`.
2. Read the shape an artifact, a checklist row, and a spec delta take in
   `~/.pi/agent/packages/pi-workbench/skills/openspec-artifact-writing/SKILL.md`.
3. Work the stage the reader approved, with the skill named above open. This file carries the way to those skills
   and no procedure of its own.

## Where this skill ends

It ends when the run holds the skill for the stage it is working. Nothing is written from this file, and a skill
named here is read by its own path.
