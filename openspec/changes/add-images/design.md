# Design

## Context

Screenshots catch whatever else is on the screen, and Anki's media folder is one
flat folder for the whole collection, where nothing says which note a file is for.

## Decisions

- **`tabs.captureVisibleTab`, cropped in the extension.** `activeTab` covers it, so
  no new permission. Check that Firefox behaves as Chrome does.
- **The rectangle is drawn by a content script**, put in the page on the gesture as
  for text.
- **Uploads happen at the add, never at the insert.** A card that is abandoned must
  leave no file behind.
- **File names come from the image's content hash.** `screenshot.png` from two
  pages would overwrite one another.
- **`storeMediaFile`** puts the file in the folder. Try its `url` parameter first:
  if Anki fetches a page's image itself, Anklipper needs no permission for that
  site, and no canvas that another site's image would taint.
- **`<img>` goes through `field-html.ts`** like everything else: the tag and its
  size, and no other attribute.

## Risks

- **Size of the draft.** It is stored on every edit, and pictures are large. If
  `storage.local` is too small, keep the image data outside the draft.
  `unlimitedStorage` would be a new permission, and has to be justified here first.
- **The overlay in its own picture.** Capture before drawing it, or hide it first.
