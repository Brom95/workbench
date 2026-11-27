## MODIFIED Requirements

### Requirement: Rows written into one checklist sit under the group each call named

When several rows are written into one checklist, each SHALL sit under the heading of the group its call named, in the
order that file's groups are written in, and the strict check of the checklist SHALL find nothing to say about a row
number and a group that disagree. The call SHALL accept the group named by its number or by the title the checklist
prints under its heading, and SHALL refuse a name that matches no group or matches more than one, naming the numbers
and titles the file holds.

#### Scenario: Rows written across two groups in one checklist

- **WHEN** one run writes a row into the second group of a checklist and a row into its third group, in either
  order
- **THEN** each row appears under the heading of the group its call named, and the file's own order of groups is
  not disturbed

#### Scenario: The strict check agrees with the file

- **WHEN** the checklist is checked strictly after rows were written through the tool
- **THEN** the check reports no mismatch between a row's leading number and the group heading over it

#### Scenario: A group named by the words the tool printed

- **WHEN** a row call names its group with the title the checklist prints under the heading, as the answer that
  listed the groups just showed it
- **THEN** the row joins that group, and the number it is written with comes from the group heading

#### Scenario: A group name that matches nothing

- **WHEN** a row call names a group no heading of that checklist carries
- **THEN** nothing is written, and the refusal prints each group the file holds with its number and its title
