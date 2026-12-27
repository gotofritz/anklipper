# adding-cards Specification

## Purpose

Checking a card, giving it tags and sending it to Anki.

## Requirements

### Requirement: Checks before sending
A card SHALL be sent only with a deck, a note type and content in the note type's first field. Every problem SHALL be named.

#### Scenario: Field empty
- **WHEN** the first field is empty
- **THEN** nothing is sent, and the field is named

#### Scenario: Only formatting
- **WHEN** the first field holds a line break and no text
- **THEN** it counts as empty

#### Scenario: No deck
- **WHEN** the card has no deck
- **THEN** it is reported

#### Scenario: Several problems
- **WHEN** more than one thing is wrong
- **THEN** all are reported

### Requirement: Sending
A card SHALL be sent once, exactly as edited, and the sidebar SHALL say when it is in Anki.

#### Scenario: Added
- **WHEN** a valid card is added
- **THEN** it is in Anki with its deck, note type, fields and tags, and the sidebar says so

#### Scenario: Pressed twice
- **WHEN** the button is pressed again without an edit
- **THEN** no second card is made

#### Scenario: Last edit
- **WHEN** the card is added right after an edit
- **THEN** the edit is stored first

### Requirement: When adding fails
A failure SHALL leave the card as it was, name the cause and what to do, and offer to try again.

#### Scenario: Anki closed
- **WHEN** a card is added while Anki is closed
- **THEN** the sidebar says so, and the card and its edits stay

#### Scenario: Try again
- **WHEN** Anki is started and Try again is pressed
- **THEN** the same card is added

### Requirement: Duplicates
When Anki already has a card with the same first field, that field SHALL be marked. The card can still be added.

#### Scenario: Marked
- **WHEN** the first field is already in Anki
- **THEN** the field is marked, and adding is possible

#### Scenario: Added all the same
- **WHEN** the user adds a duplicate
- **THEN** it is added

#### Scenario: Field changed
- **WHEN** the first field is edited
- **THEN** the mark goes until Anki was asked again

#### Scenario: Check failed
- **WHEN** Anki could not be asked
- **THEN** the card is not called unique

### Requirement: Tags
Tags SHALL be added one by one, offered from the collection's own, and removed with a button. A new tag SHALL be accepted.

#### Scenario: Typed
- **WHEN** a tag is typed and entered
- **THEN** the card has it, and the box is empty

#### Scenario: Offered
- **WHEN** the collection has tags
- **THEN** those the card lacks are offered

#### Scenario: New tag
- **WHEN** the tag is not in the collection
- **THEN** it is accepted

#### Scenario: Tag with a space
- **WHEN** a tag has a space in it
- **THEN** it is refused, and the sidebar says why

#### Scenario: Removed
- **WHEN** a tag's button is pressed
- **THEN** the card no longer has it

#### Scenario: Tags not readable
- **WHEN** the collection's tags cannot be read
- **THEN** none are offered, and the card can still be edited

### Requirement: The last deck
The deck of a card that was added SHALL be remembered for the next one.

#### Scenario: Added
- **WHEN** a card is added
- **THEN** its deck is remembered

#### Scenario: Discarded
- **WHEN** a card is discarded
- **THEN** no deck is remembered
