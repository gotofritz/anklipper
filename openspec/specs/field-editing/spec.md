# field-editing Specification

## Purpose

Writing in a card's fields: formatting, the HTML view, pasting and the keyboard.

## Requirements

### Requirement: Formatting
Bold, italic, underline, superscript and subscript SHALL apply to exactly the selected text, go off again on a second use, and be sent to Anki. One button SHALL clear them all.

#### Scenario: Applied
- **WHEN** a word is selected and made bold
- **THEN** that word alone is bold

#### Scenario: Taken off
- **WHEN** the whole selection is already bold and bold is used
- **THEN** it is no longer bold

#### Scenario: State of the buttons
- **WHEN** the selection is bold
- **THEN** the button shows it

#### Scenario: Cleared
- **WHEN** the formatting of a selection is cleared
- **THEN** the rest of the field keeps its own

#### Scenario: In Anki
- **WHEN** a formatted card is added
- **THEN** the note has the formatting

### Requirement: Only safe markup
A field SHALL hold text, line breaks and the five formats, and nothing else, whatever its source.

#### Scenario: Scripts and styles
- **WHEN** content with a script, a handler, a style or an embed reaches a field
- **THEN** none of it is kept

#### Scenario: Unknown tags
- **WHEN** content has a tag that is not allowed
- **THEN** the tag goes, and its text stays

#### Scenario: Captured text
- **WHEN** the captured text looks like markup
- **THEN** the card shows it as text

### Requirement: Pasting
Pasted content SHALL keep the allowed formats and lose everything else.

#### Scenario: Rich content
- **WHEN** formatted content is pasted
- **THEN** the allowed formats stay, and the rest goes

#### Scenario: Plain text
- **WHEN** only text is on the clipboard
- **THEN** it is pasted as text

### Requirement: The HTML view
Each field SHALL have a button that shows its HTML as text that can be edited.

#### Scenario: Shown
- **WHEN** the HTML button is pressed
- **THEN** the field's HTML is shown

#### Scenario: Edited
- **WHEN** the HTML is edited and the button is pressed again
- **THEN** the field shows the result

### Requirement: The keyboard
Anki's own shortcuts for formatting, cloze and the HTML view SHALL work, with Ctrl or Command, and each button SHALL name its shortcut. Ctrl+R SHALL stay the browser's.

#### Scenario: Shortcut
- **WHEN** an Anki shortcut is pressed in a field
- **THEN** its action runs

#### Scenario: On a Mac
- **WHEN** the Command key is used
- **THEN** it works as Ctrl does

#### Scenario: Reload
- **WHEN** Ctrl+R is pressed
- **THEN** the browser gets it

#### Scenario: Named on the button
- **WHEN** a button has a shortcut
- **THEN** the button names it

### Requirement: The caret stays
Changing a field from outside the keyboard SHALL leave the caret where it was.

#### Scenario: Field rewritten
- **WHEN** the field that has the focus is rewritten
- **THEN** the caret stays in its place

### Requirement: Reachable without a mouse
Every control in the editor SHALL have a name and be reachable from the keyboard.

#### Scenario: Editor
- **WHEN** the editor is open
- **THEN** every control has a name and is in the tab order
