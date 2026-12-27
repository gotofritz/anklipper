# drafts Specification

## Purpose

Keeping the card being edited, so that no work is lost before it is in Anki.

## Requirements

### Requirement: The card is kept
The card SHALL be stored from the moment it is captured, and every edit to it stored shortly after it is made.

#### Scenario: Stored at once
- **WHEN** a capture finishes
- **THEN** the card is stored before the sidebar shows it

#### Scenario: Edits
- **WHEN** the user types, then stops
- **THEN** one write stores the last of what was typed

#### Scenario: Reopened
- **WHEN** the sidebar is closed and opened again
- **THEN** the card is there with its edits

#### Scenario: Closing while typing
- **WHEN** the sidebar closes before the last edit was stored
- **THEN** the edit is stored

#### Scenario: Background unloaded
- **WHEN** the browser unloads Anklipper's background and starts it again
- **THEN** the card is still there

#### Scenario: Not stored
- **WHEN** the browser refuses to store an edit
- **THEN** the sidebar says so, until a later write succeeds

### Requirement: A second capture
A capture made while a card is open SHALL wait behind it, and the user SHALL be asked which to keep.

#### Scenario: Asked
- **WHEN** text is captured while a card is open
- **THEN** the open card stays, and the sidebar asks

#### Scenario: Keep the open card
- **WHEN** the user keeps the card that is open
- **THEN** the waiting capture is dropped

#### Scenario: Use the new selection
- **WHEN** the user chooses the new selection
- **THEN** it is opened in place of the old card

#### Scenario: A third capture
- **WHEN** text is captured while another capture is waiting
- **THEN** it replaces the one that was waiting

#### Scenario: Late edit
- **WHEN** an edit to the old card is written after the new one took its place
- **THEN** the new card is not overwritten

#### Scenario: Unreadable card
- **WHEN** the stored card cannot be read
- **THEN** the new capture takes its place

### Requirement: After adding
A card that was added SHALL no longer be kept, and the capture waiting behind it SHALL open.

#### Scenario: Nothing waiting
- **WHEN** a card is added
- **THEN** the sidebar says so, and holds no card

#### Scenario: One waiting
- **WHEN** a card is added while a capture waits
- **THEN** the capture opens

#### Scenario: Waiting capture not readable
- **WHEN** the waiting capture cannot be read or moved
- **THEN** nothing is destroyed

### Requirement: Discarding
A card SHALL be discarded only with its button.

#### Scenario: Discard
- **WHEN** the user presses Discard
- **THEN** the card is gone, and nothing is sent to Anki

#### Scenario: Escape
- **WHEN** the user presses Escape
- **THEN** the card stays

### Requirement: The open sidebar follows captures
A sidebar that is already open SHALL show a new capture without being reopened, and SHALL NOT disturb the user's typing when only the open card was stored.

#### Scenario: New capture
- **WHEN** a card is captured while the sidebar is open and empty
- **THEN** the card appears

#### Scenario: Own edits
- **WHEN** the open card is stored while the user types
- **THEN** the editor is not rebuilt
