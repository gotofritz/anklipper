# landing-area Specification

## Purpose

The box that holds the captured text outside the card's fields, and fills them.

## Requirements

### Requirement: The captured text stays
The landing area SHALL hold the captured text as plain text that can be edited, and no change of note type SHALL alter it. It is never sent to Anki.

#### Scenario: Shown
- **WHEN** a captured card is opened
- **THEN** the box holds the text

#### Scenario: Note type changed
- **WHEN** the new note type shares no field with the old one
- **THEN** the box still holds the text

#### Scenario: Edited
- **WHEN** the user edits the text
- **THEN** the edit is stored with the card

#### Scenario: Not part of the note
- **WHEN** the card is added
- **THEN** only the note type's own fields are sent

### Requirement: Filling a field
The selected part of the box, or all of it when nothing is selected, SHALL be sent to the chosen field, as text. The box itself SHALL NOT change.

#### Scenario: Selected part
- **WHEN** part of the text is selected and sent
- **THEN** the field gets that part

#### Scenario: Nothing selected
- **WHEN** nothing is selected
- **THEN** all of the text is sent

#### Scenario: Text that looks like markup
- **WHEN** the text holds characters that mean something in HTML
- **THEN** the field shows them as they were

#### Scenario: Box unchanged
- **WHEN** text was sent
- **THEN** the box still holds all of it

### Requirement: Adding and replacing
**Add to field** SHALL put the text where the caret was last in that field, or at the end. **Replace field** SHALL replace all that the field holds.

#### Scenario: At the caret
- **WHEN** the caret was left in the middle of the field
- **THEN** the text goes there

#### Scenario: No caret
- **WHEN** the field was never entered
- **THEN** the text goes at its end

#### Scenario: Replace
- **WHEN** Replace field is pressed
- **THEN** the field holds only the text

#### Scenario: Empty field
- **WHEN** the chosen field is empty
- **THEN** only Replace field can be pressed

### Requirement: Choosing the field
The **Send to** menu SHALL list the note type's fields and start on the first.

#### Scenario: First field
- **WHEN** a card is opened
- **THEN** the first field is chosen

#### Scenario: Note type changed
- **WHEN** the note type changes
- **THEN** the menu lists the new fields, and keeps the choice if the field is still there

#### Scenario: Chosen field gone
- **WHEN** the new note type lacks the chosen field
- **THEN** the first field is chosen
