# Design

How Anklipper is built, and why. What it does is in
[`openspec/specs/`](../openspec/specs/), which folder does what is in
[AGENTS.md](../AGENTS.md), and how to build and test it is in the
[developer guide](developer-guide.md). Keep behaviour out of this file.

Numbers such as 3.2 or 10a.1, here and in comments in the code, are decisions of
the plans from before OpenSpec: 3.2 was in `docs/archive/03-*.md`, and P1 to P12
in `docs/archive/00-plan.md`. Those files are only in the git history, before #43.

## Decisions to keep

Change one only in a proposal that says so.

| Decision | Why |
|----------|-----|
| WXT builds the extension | It makes the manifest and both browsers' builds |
| The UI is the sidebar | It survives a click elsewhere, so a card is not lost |
| Ports and adapters | Tests need neither Anki nor a browser |
| `CardDraft` is the only contract | Generation, the editor and the adapter change apart |
| Firefox first, Chrome kept building | Firefox is stricter, so Chrome only adds |
| No AI, and nothing leaves the computer | Until a proposal says exactly what would |
| Cloze is a kind of note type | Its markup is string work, and needs no second model |
| The origin is read at run time | Firefox makes a new one for each installation |
| No `requestPermission` handshake with AnkiConnect | There is nothing for it to unblock: see below |
| Field content is HTML, and one module decides what kind | Nothing else has to be trusted |
| The captured text also lives outside the fields | A change of note type cannot move it |
| No LaTeX or MathJax, ever | Not a goal of this project |

## Contexts and messages

The background, the content script and the sidebar share one union of messages
on `type`, in `src/messaging/types.ts`; `ResponseMap` beside it says what each
is answered with. Every answer is a `Result`, so a caller that forgets the
failure is a type error.

- `dispatch` takes an untrusted value and never throws: an unknown type is
  `unknown-message`, and a handler that throws is `handler-failed`.
- `no-receiver` is normal. No content script runs on `about:` pages, in the PDF
  viewer, or in a tab that was open before the extension was installed.
- **Nothing durable is held in module scope.** Firefox's event page and Chrome's
  service worker are unloaded when idle, and `startBackground` runs again.
- **Reads of the draft go over the channel, writes do not.** The sidebar writes
  through `DraftStore`: a write through the background would have to survive a
  page that is unloaded, to reach the same storage.

## Browser APIs (`src/platform/`)

One module for each port, with the real implementation beside the interface and
the fakes in `fakes/`.

- `SidebarPort` covers Firefox's `sidebarAction` and Chrome's `sidePanel`, and
  promises only what both can do. Chrome's panel belongs to a tab or window,
  Firefox's to a window.
- Both browsers want `open` inside the gesture's own task, so the wrapper calls
  the browser before it awaits anything. An `await` put in front of it breaks
  the context menu, and only a test notices.
- The same holds for `permissions.request`. The Save press and the **Allow
  access to Anki** button ask first and check nothing before.

## The card (`src/core/`)

A draft is an immutable value, and every transition a pure function.

- **Fields are keyed by name**, never by position: note types are edited in Anki.
- **`field-html.ts` rebuilds rather than filters.** Markup is parsed into runs of
  text with marks (`b`, `i`, `u`, `sub`, `sup`, and `<br>` as a newline) and
  written back from that list, with no attributes. So nothing survives that this
  module did not write, and doing it twice changes nothing.
- **Runs are the coordinates.** A field's runs joined together are the text that
  `cloze.ts` works in, so an offset in the rendered field needs no translation.
- **Empty means no text.** An emptied `contenteditable` still holds a `<br>`.
- **Text that enters a field is escaped**: the capture, the landing area, the
  page's title and address.
- **The stash is bounded.** Restoring consumes it, and clearing a field clears
  that name from every stash.
- `createdAt` is a capture's identity: one gesture, one time.
- `draft.generation` names the generator and its version, so that cards of a
  later one can be told apart.

### Cloze

The `{{cN::answer::hint}}` markup in the field is the only record of a deletion.
There is no list of ranges beside it to drift.

- Gaps in the numbers are left alone. Renumbering happens only when asked.
- Captured text may hold braces. `addDeletion` parses what it wrote, and refuses
  when that would not mean what was asked. Markup it cannot read is an issue,
  never a guess.
- `field-cloze.ts` asks the model first, then puts the braces into the field as
  unmarked text: `{{c1::<b>Paris</b>}}`. If the field's text and the model's then
  differ, it refuses.
- Offsets are used at once, and never held across an edit.
- Basic and Cloze share no field name, so changing the note type would put the
  text away. That is why converting is a button of its own.

## Capture (`src/background/capture.ts`, `src/content/`)

- The menu event's `selectionText` is cut by the browser and has no
  surroundings, so a content script reads the page. The event's text is the
  fallback.
- The script has no match patterns, since those would be host permissions at
  install. A tab without it answers `no-receiver`, which buys one injection and
  one retry.
- The sidebar is opened first, and then not waited for: what
  `sidebarAction.open()` does when the sidebar is already open is not ours to
  rely on. It has a bounded moment to answer, after the draft is stored.
- `getSelection()` does not reach into a shadow root, and a frame from another
  site is a context of its own.
- Defaults are read for each capture, after `sidebar.open`, because the
  background holds nothing and the settings may have changed.
- `describeCapture` is what may be reported: kinds and our own messages.
  Production wires no reporter.

## The draft in storage

There are two slots, `draft` and `pending-draft`, each a `DraftStore` over one
key. `src/sidebar/session.ts` has the moves between them, and nothing is
destroyed before its replacement is known.

- Writes wait for `SAVE_DEBOUNCE_MS`, and are flushed before a submit and on
  `pagehide`, the last event a closing sidebar gets.
- A write happens only while the slot still holds that capture. Without that, the
  flush of an editor being removed would put the old card over the new one.
- The panel is keyed on the capture, not on the draft. It reads again on each
  storage change, its own saves included, and building the editor again would
  lose the caret.
- Firefox's sidebar stays open between captures, so it watches the storage
  rather than reading once.
- Retrying is manual. A queue would need rules for order and conflicts that
  nothing has shown a need for.

## Settings (`src/core/settings*.ts`, `src/options/`)

- **`storage.local`, never `sync`**: decks and note types belong to one machine.
- **Migrations are pure functions of the payload.** One that reads today's
  defaults would give another answer next year. The runner sorts them and stamps
  the version. A payload from a newer version is left alone.
- **Writes are read, change, write**, so that a key this version does not know
  survives.
- **Reading degrades, saving refuses.** A bad stored value must not stop the
  extension; a person in front of a form can be told.
- **The note type is stored whole, not by name**: the background needs its fields
  and cannot ask Anki during a gesture.
- **`Remembered` is apart from `Settings`**, with its own port and key: one is
  what Anklipper noticed, the other what the user chose. Its two halves, the last
  deck and the pins, are written only through `updateRemembered`, or one would
  overwrite the other. They are noted when a card is added, not when a menu
  changes.
- **The address may only be this computer's**, in the schema and in the
  manifest's optional hosts, so that no setting can send a card elsewhere.
- `from-settings.ts` builds the client for each call, so a change needs no reload.

## AnkiConnect (`src/anki/`)

It gets what it needs from the browser as plain values: the origin, and a function
that says whether the host permission is granted.

- **Each cause of failure has its own fix**, so the probe answers with a cause and
  never a boolean.
- **There is no `origin-rejected` cause.** AnkiConnect sets CORS headers and
  leaves the refusing to the browser, and a granted host permission exempts the
  extension. In a trial with a real Anki (25.09.4), an origin that is not in
  `webCorsOriginList` was served.
- **Never suggest `"*"` in that list.** Web pages are the one thing it does
  constrain.
- **Requests carry no headers**, which keeps them simple requests with no
  preflight.
- **Replies are checked, never cast.** One that does not fit is
  `malformed-response`.
- The flavour of a note type is read from its templates. The name decides only
  when those cannot be read.
- `addNote` sends `allowDuplicate: true`, because `canAddNote` already warned.
- `hostPermissionFor(endpoint)` checks before each call, so that a port the
  browser blocks is not reported as Anki being closed.

## The sidebar (`src/sidebar/`)

- **One view-model** stands between the components and the ports. It is a rune
  module (`.svelte.ts`), and holds the draft as `$state.raw`, since a draft is
  replaced whole.
- **Components emit intents.** None computes a draft, writes cloze markup or
  decides what a note type changes.
- **Every read is idle, loading, ready or failed**: an empty deck list looks just
  like Anki being closed.
- **`error-copy.ts` has every sentence about a failure**, in tables keyed by the
  unions, so a new cause without words is a type error. The options page uses it
  too.
- **Native controls.** The pickers are a `<select>` with a filter box, and tags
  complete through a `<datalist>`.
- **No browser editing command is used.** Formatting and pasting are functions of
  the HTML and a range, so jsdom and Firefox give the same field.
- `selection.dom.ts` counts exactly what `fieldText` counts, a `<br>` as one
  character. It has tests of its own, since that is where a slip by one hides.
- **A button takes the focus from the field**, so each field reports its selection
  as the caret moves, and the toolbar uses the last one. The landing area uses the
  caret of each field for the same reason.
- `shortcuts.ts` is the one table of keys.

## Permissions

| Permission | Why |
|------------|-----|
| `activeTab`, `scripting` | Read the page the user captures from, on that gesture |
| `contextMenus` | The **Create Anki Card** entry |
| `storage` | The settings and the draft |
| `sidePanel` | Chrome's sidebar, added by WXT. Firefox needs none |
| `http://127.0.0.1:8765/*` | AnkiConnect at its own default address |
| `http://127.0.0.1/*`, `http://localhost/*` (optional) | Another port, when the user sets one. Asked for when saving |

Firefox does not grant a host permission at install, so the extension checks and
asks at run time. Chrome grants it, and the same check passes.

The shortcut (`commands`) and the settings page (`options_ui`) are keys of the
manifest, and need no permission. The page opens in a tab, because the panel
in `about:addons` is too low for the form.

The identity is pinned in `src/manifest/manifest.ts`: `gecko.id` on Firefox and
`key` on Chrome. Without that, the origin would change at each reload.

## Not planned yet

Two proposals in [`openspec/changes/`](../openspec/changes/) are not built:
`add-connection-diagnostics` and `add-images`. Generating cards with AI is
[#40](https://github.com/gotofritz/anklipper/issues/40) until its questions about
privacy are answered.

Set aside without a plan: capture of a whole page, audio and video, image
occlusion, automatic tags, several cards from one selection, card templates, a
history of cards, a queue of failed cards, and Chrome as a browser that is
supported.
