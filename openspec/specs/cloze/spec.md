# cloze Specification

## Purpose

Fill-in-the-blank cards: hiding parts of a text and showing what is hidden.

## Requirements

### Requirement: Offered for cloze note types
The cloze controls SHALL be shown for a note type whose templates use cloze, whatever its name, and for no other.

#### Scenario: Cloze note type
- **WHEN** a cloze note type is chosen
- **THEN** the controls appear

#### Scenario: Other note types
- **WHEN** the note type is not a cloze one
- **THEN** there are no controls

#### Scenario: Custom note type
- **WHEN** the note type's name does not mention cloze and its templates use it
- **THEN** it is a cloze note type

#### Scenario: Templates not readable
- **WHEN** the templates cannot be read
- **THEN** the name decides

### Requirement: Hiding text
Marking a selection SHALL hide it under the next free number, or under a number the user picks, and keep its formatting.

#### Scenario: Next number
- **WHEN** two parts are marked one after the other
- **THEN** the first is c1 and the second c2

#### Scenario: Same number
- **WHEN** the user picks a number in use
- **THEN** both parts are hidden together

#### Scenario: Formatted text
- **WHEN** bold text is marked
- **THEN** it stays bold

#### Scenario: Braces in the text
- **WHEN** the text already has braces of its own
- **THEN** they are left alone

### Requirement: Refusals
A mark that cannot be made SHALL be refused with its reason, and leave the field as it was.

#### Scenario: Nothing selected
- **WHEN** nothing is selected
- **THEN** the editor asks for a selection

#### Scenario: Overlap
- **WHEN** the selection overlaps hidden text
- **THEN** it is refused, and the message names the hidden part

#### Scenario: Broken markup
- **WHEN** the field has cloze markup that cannot be read
- **THEN** the mark is refused

### Requirement: What is hidden
The hidden parts SHALL be listed by number, and removing one SHALL show its text again and leave the other numbers as they are.

#### Scenario: Listed
- **WHEN** two parts share a number
- **THEN** they are one entry

#### Scenario: Removed
- **WHEN** an entry is removed
- **THEN** its text is no longer hidden, and it leaves the list

#### Scenario: Numbers kept
- **WHEN** c1 is removed and c2 stays
- **THEN** c2 is still c2

### Requirement: Converting a card
A card that is not cloze SHALL be converted by a button, which carries its first field over.

#### Scenario: Converted
- **WHEN** Convert to cloze is pressed
- **THEN** the card has the first cloze note type of the collection, with the text in its first field

#### Scenario: Not offered
- **WHEN** the card is a cloze card already, or the collection has no cloze note type
- **THEN** there is no button

### Requirement: Something must be hidden
A cloze card SHALL NOT be added while nothing in it is hidden.

#### Scenario: Nothing hidden
- **WHEN** a cloze card with no hidden part is added
- **THEN** it is not sent, and the editor says why

#### Scenario: Markup sent as it is
- **WHEN** a cloze card is added
- **THEN** Anki gets the markup unchanged
