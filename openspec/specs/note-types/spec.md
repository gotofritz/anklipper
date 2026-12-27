# note-types Specification

## Purpose

Which kind of card is made, and what happens to its content when that changes.

## Requirements

### Requirement: Every note type in the collection
The editor SHALL offer the user's own decks and note types, and show all of a note type's fields in the order the collection has them.

#### Scenario: Lists
- **WHEN** Anki answers
- **THEN** its decks and note types can be chosen

#### Scenario: Fields in order
- **WHEN** a note type with many fields is chosen
- **THEN** all of them are shown, in the collection's order, and all are sent

#### Scenario: Waiting for Anki
- **WHEN** Anki has not answered yet
- **THEN** the editor says that it is asking, and keeps the card's own deck and note type

#### Scenario: Lists not available
- **WHEN** Anki cannot be read
- **THEN** the editor says why, and offers to try again

### Requirement: Finding a deck or note type
Each list SHALL have a box that narrows it, ignoring case. The chosen entry SHALL stay visible.

#### Scenario: Narrowed
- **WHEN** part of a name is typed
- **THEN** only the names that contain it are listed

#### Scenario: Chosen entry
- **WHEN** the chosen entry does not match
- **THEN** it is listed all the same

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** the list says so

### Requirement: Changing the note type
Changing the note type SHALL carry over the fields both have by name. The other content SHALL be kept and named, and come back when the user changes back.

#### Scenario: Shared names
- **WHEN** both note types have a field of the same name
- **THEN** its content stays

#### Scenario: Content put away
- **WHEN** a filled field is not in the new note type
- **THEN** the editor says that the old note type's content is kept

#### Scenario: Changed back
- **WHEN** the user goes back to the first note type
- **THEN** the content returns

#### Scenario: Field in use
- **WHEN** a field that carried over has content
- **THEN** what comes back does not overwrite it

#### Scenario: Cleared on purpose
- **WHEN** the user clears a field, then changes note type and back
- **THEN** the old content does not return

### Requirement: Note types edited in Anki
When a card is opened, its note type SHALL be read again from Anki, and the card fitted to it by the same rule.

#### Scenario: Field gone
- **WHEN** a field was removed or renamed in Anki since the capture
- **THEN** the other fields stay, and its content is kept

#### Scenario: Unchanged
- **WHEN** nothing changed in Anki
- **THEN** the card is not touched

#### Scenario: Unknown to Anki
- **WHEN** Anki has no note type of that name
- **THEN** the card is left as it is
