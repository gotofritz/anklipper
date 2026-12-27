# Add images

## Why

A diagram, a chart or a code block that reads badly as text is when a card most
needs a picture, and Anklipper captures text only. This was milestone 11.

## What Changes

- Capture a part of the visible page by dragging a rectangle, from the menu or a
  shortcut.
- Put an image that is already on the page into a card, from the menu.
- Paste or drop an image into a field.
- See a captured picture before it goes into a field.
- Images are sent to Anki only when the card is added.

Not part of it: capture of a whole page, audio and video, and editing pictures
(arrows, boxes, occlusion).

## Capabilities

### New Capabilities

- `images`: getting pictures onto a card, and into Anki's media folder.

### Modified Capabilities

- `field-editing`: a field may also hold images.

## Impact

`src/content/` (the overlay), `src/platform/` (capture of the visible tab),
`src/core/field-html.ts` (the `img` tag), `src/anki/` (`storeMediaFile`), and the
draft in storage. The permissions should not change: `activeTab` covers the capture.
