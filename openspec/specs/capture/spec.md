# capture Specification

## Purpose

Turning text selected on a web page into a card to edit, from the menu or the keyboard.

## Requirements

### Requirement: Starting a card
Selected text SHALL become a card from the **Create Anki Card** menu entry, which is offered on selections only, or from Alt+Shift+A.

#### Scenario: From the menu
- **WHEN** text is selected and the menu entry is chosen
- **THEN** a draft is stored with the text, and the sidebar opens

#### Scenario: From the keyboard
- **WHEN** the shortcut is pressed
- **THEN** the same happens

#### Scenario: Ready to add
- **WHEN** text is captured while Anki has its standard deck and note type
- **THEN** the draft is valid without an edit

### Requirement: What is taken from the page
A capture SHALL hold the selected text as plain text with its line breaks, the block around it, the nearest heading before it, and the page's title and address. It SHALL keep the selection's own HTML beside them.

#### Scenario: Text and surroundings
- **WHEN** a sentence in a paragraph under a heading is captured
- **THEN** the sentence, the paragraph and the heading are kept

#### Scenario: Markup in the selection
- **WHEN** the selection holds markup
- **THEN** the text has none of it and keeps its line breaks, and the HTML is kept apart

#### Scenario: No heading
- **WHEN** nothing before the selection is a heading
- **THEN** none is reported

#### Scenario: Several blocks
- **WHEN** the selection spans several blocks
- **THEN** the surroundings are the block that holds them all

#### Scenario: Source kept as captured
- **WHEN** the card's fields are edited
- **THEN** what was captured does not change

### Requirement: Limits
The selected text SHALL be cut at 10 000 characters and the text around it at 1 000, each with a warning.

#### Scenario: Long selection
- **WHEN** the selection is over the limit
- **THEN** it is cut, with a warning

#### Scenario: Long surroundings
- **WHEN** the block around the selection is over its limit
- **THEN** it is cut, with a warning

### Requirement: Pages that cannot be read
When part or all of a page cannot be read, the sidebar SHALL say what could not be read. Where the browser's menu supplied the text, a card SHALL be made from that.

#### Scenario: No access to the page
- **WHEN** the browser lets no extension read the page, and the menu supplied text
- **THEN** the card is made from the menu's text

#### Scenario: Hidden from extensions
- **WHEN** the selection is in a shadow root or in a frame from another site
- **THEN** the card carries a warning that names the cause

#### Scenario: Warnings are shown
- **WHEN** a card with a warning is opened
- **THEN** the sidebar names what the capture could not read

#### Scenario: Nothing at all
- **WHEN** neither the page nor the menu gave any text
- **THEN** the capture fails, and no draft is stored

### Requirement: Reading only on request
Anklipper SHALL read a page only when the user captures from it.

#### Scenario: Not asked
- **WHEN** a page is open and nothing was captured
- **THEN** nothing of it is read

#### Scenario: Tab opened before Anklipper
- **WHEN** text is captured in a tab that Anklipper has not read before
- **THEN** its script is put in the page, and the capture goes on

### Requirement: The sidebar never holds up a capture
A capture SHALL be stored whether or not the sidebar opens.

#### Scenario: Sidebar refuses
- **WHEN** the browser refuses to open the sidebar
- **THEN** the draft is stored all the same

#### Scenario: Sidebar does not answer
- **WHEN** the sidebar never finishes opening
- **THEN** the draft is stored, without waiting for it

### Requirement: Starting values
A new card SHALL start with the deck the last card went into, or else the default deck, and with the default note type and tags.

#### Scenario: From the settings
- **WHEN** a deck, a note type and tags are set and no card was added yet
- **THEN** the card starts with them

#### Scenario: Last deck
- **WHEN** a card was added to another deck
- **THEN** the next card starts on that deck

#### Scenario: Settings cannot be read
- **WHEN** the stored settings are unreadable
- **THEN** the card is made with the values Anklipper ships with

### Requirement: The source in a field
The page's address and title SHALL be written into the fields the settings name, and otherwise into none. They SHALL be escaped, and never replace what a field holds.

#### Scenario: No field named
- **WHEN** the settings name no field
- **THEN** neither is written into the card

#### Scenario: Address and title
- **WHEN** the settings name a field for each
- **THEN** each is written into its field

#### Scenario: As a link
- **WHEN** the address is to be written as a link
- **THEN** the field holds a link

#### Scenario: Field in use
- **WHEN** the named field already has content
- **THEN** it is left alone

#### Scenario: Field not in the note type
- **WHEN** the note type has no field of that name
- **THEN** it is skipped

#### Scenario: Markup in a title
- **WHEN** the page's title holds markup
- **THEN** the card shows it as text
