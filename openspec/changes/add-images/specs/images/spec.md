## Purpose

Getting pictures from a page or the clipboard onto a card, and into Anki's media.

## ADDED Requirements

### Requirement: Capturing part of the page

The user SHALL capture a part of the visible page by dragging a rectangle, from the
menu or a shortcut, and see the picture before it goes into a field.

#### Scenario: Rectangle

- **WHEN** a rectangle is dragged over the page
- **THEN** the sidebar shows a picture of exactly that part

#### Scenario: Cancelled

- **WHEN** the user presses Escape, right-clicks or leaves the page while dragging
- **THEN** no picture is kept

#### Scenario: Overlay not in the picture

- **WHEN** a part of the page is captured
- **THEN** the picture does not show the rectangle

### Requirement: Other ways in

An image on the page SHALL be taken from the menu, and one from the clipboard or a
file by pasting or dropping it into a field.

#### Scenario: Image on the page

- **WHEN** the menu entry is chosen on an image
- **THEN** the image can be put into a field

#### Scenario: Pasted or dropped

- **WHEN** an image is pasted or dropped into a field
- **THEN** it is in the field, at the caret

### Requirement: Uploading with the card

Images SHALL be stored in Anki only when the card is added, each once, under a name
that no other image has.

#### Scenario: Added

- **WHEN** a card with an image is added
- **THEN** the image is in Anki, and the note's field shows it

#### Scenario: Abandoned

- **WHEN** a card with an image is discarded
- **THEN** nothing was stored in Anki

#### Scenario: Names

- **WHEN** two different images are added, and one of them a second time
- **THEN** each has a name of its own, and neither is stored twice

#### Scenario: Upload fails

- **WHEN** an image cannot be stored
- **THEN** the card is not added, and stays as it was with its image, to try again
