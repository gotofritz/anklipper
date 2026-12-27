import { describe, expect, it } from "vitest";

import { BASIC, CLOZE } from "@/fixtures/note-types";

import {
  BASIC_GENERATOR,
  generateBasicCard,
  generateFromCapture,
} from "./generate";
import { validateDraft } from "./validate";

const SELECTION = { text: "  Paris is the capital of France.  " };
const CONTEXT = {
  surroundingText:
    "France is a country in Europe. Paris is the capital of France.",
  url: "https://example.test/france",
  title: "France — Example",
};
const DEFAULTS = { deck: "Geography", noteType: BASIC, tags: ["anklipper"] };
const AT = () => new Date("2026-01-01T12:00:00.000Z");

describe("generateBasicCard", () => {
  it("preserves the selection, url, and title verbatim (3.6)", () => {
    const draft = generateBasicCard(SELECTION, CONTEXT, DEFAULTS, { now: AT });

    expect(draft.source).toEqual({
      text: "  Paris is the capital of France.  ",
      context: CONTEXT.surroundingText,
      url: CONTEXT.url,
      title: CONTEXT.title,
    });
  });

  it("puts the selection in the primary field and leaves the rest to the user", () => {
    const draft = generateBasicCard(SELECTION, CONTEXT, DEFAULTS, { now: AT });

    expect(draft.fields).toEqual({
      Front: "Paris is the capital of France.",
      Back: "",
    });
  });

  // 10.3: capture stays plain text, and a field holds HTML from M10 — so the
  // one thing generation must do is make sure the page's text cannot become
  // the collection's markup.
  // @openspec field-editing#captured-text
  it("escapes the selection rather than letting it be markup", () => {
    const draft = generateBasicCard(
      { text: "<script>alert(1)</script> & <b>bold</b>" },
      CONTEXT,
      DEFAULTS,
      { now: AT },
    );

    expect(draft.fields.Front).toBe(
      "&lt;script&gt;alert(1)&lt;/script&gt; &amp; &lt;b&gt;bold&lt;/b&gt;",
    );
  });

  it("keeps the selection's line breaks as breaks", () => {
    const draft = generateBasicCard({ text: "one\ntwo" }, CONTEXT, DEFAULTS, {
      now: AT,
    });

    expect(draft.fields.Front).toBe("one<br>two");
  });

  // 10a.1: the landing area starts as what was selected, so a note-type
  // change that stashes every field still leaves the text on screen.
  it("seeds the landing area with the selection", () => {
    const draft = generateBasicCard(SELECTION, CONTEXT, DEFAULTS, { now: AT });

    expect(draft.scratch).toBe("Paris is the capital of France.");
  });

  it("leaves the landing area as plain text (5.2, 10.3)", () => {
    const draft = generateBasicCard(
      { text: "<b>Paris</b> & Lyon" },
      CONTEXT,
      DEFAULTS,
      { now: AT },
    );

    expect(draft.scratch).toBe("<b>Paris</b> & Lyon");
  });

  it("takes the deck, note type, and tags from the defaults", () => {
    const draft = generateBasicCard(SELECTION, CONTEXT, DEFAULTS, { now: AT });

    expect(draft.deck).toBe("Geography");
    expect(draft.noteType).toBe(BASIC);
    expect(draft.tags).toEqual(["anklipper"]);
  });

  it("records which generator made it, so a later one is distinguishable", () => {
    const draft = generateBasicCard(SELECTION, CONTEXT, DEFAULTS, { now: AT });

    expect(draft.generation).toEqual(BASIC_GENERATOR);
    expect(draft.createdAt).toBe("2026-01-01T12:00:00.000Z");
  });

  it("produces a draft that validates", () => {
    expect(
      validateDraft(
        generateBasicCard(SELECTION, CONTEXT, DEFAULTS, { now: AT }),
      ),
    ).toEqual([]);
  });

  it("produces a cloze draft that does not validate until a deletion is marked", () => {
    const draft = generateBasicCard(
      SELECTION,
      CONTEXT,
      { ...DEFAULTS, noteType: CLOZE },
      { now: AT },
    );

    expect(draft.fields.Text).toBe("Paris is the capital of France.");
    expect(validateDraft(draft).map((issue) => issue.code)).toEqual([
      "cloze-no-deletions",
    ]);
  });

  it("stamps the current time when no clock is given", () => {
    const before = Date.now();
    const draft = generateBasicCard(SELECTION, CONTEXT, DEFAULTS);

    expect(Date.parse(draft.createdAt)).toBeGreaterThanOrEqual(before);
  });
});

const CAPTURE = {
  text: "Paris is the capital of France.",
  html: "<b>Paris</b> is the capital of France.",
  context: "France is a country in Europe. Paris is the capital of France.",
  heading: "France",
  title: "France — Example",
  url: "https://example.test/france",
  warnings: [],
};

describe("generateFromCapture", () => {
  // @openspec capture#ready-to-add
  it("produces a draft that validates (M5, test 8)", () => {
    const draft = generateFromCapture(CAPTURE, DEFAULTS, { now: AT });

    expect(validateDraft(draft)).toEqual([]);
    expect(draft.fields.Front).toBe("Paris is the capital of France.");
  });

  // @openspec capture#markup-in-the-selection
  it("keeps the surrounding block, the heading, and the markup as source (5.2)", () => {
    const draft = generateFromCapture(CAPTURE, DEFAULTS, { now: AT });

    expect(draft.source).toEqual({
      text: CAPTURE.text,
      context: CAPTURE.context,
      heading: "France",
      html: CAPTURE.html,
      url: CAPTURE.url,
      title: CAPTURE.title,
    });
  });

  // 5.4: a card silently missing its context is worse than one that says so.
  it("carries the capture's warnings into the draft's generation metadata", () => {
    const warnings = [
      { kind: "shadow-dom", message: "the selection is inside a shadow root" },
    ] as const;

    const draft = generateFromCapture({ ...CAPTURE, warnings }, DEFAULTS, {
      now: AT,
    });

    expect(draft.generation).toEqual({ ...BASIC_GENERATOR, warnings });
  });

  it("leaves the generator metadata alone when nothing went wrong", () => {
    expect(
      generateFromCapture(CAPTURE, DEFAULTS, { now: AT }).generation,
    ).toEqual(BASIC_GENERATOR);
  });
});

describe("the source, written into fields", () => {
  // Test 9 of the M8 plan, at the layer a capture goes through.
  it("puts the source URL in the field the settings name", () => {
    const draft = generateBasicCard(
      SELECTION,
      CONTEXT,
      { ...DEFAULTS, fieldMapping: { sourceUrl: "Back", sourceTitle: "" } },
      { now: AT },
    );

    expect(draft.fields.Back).toBe(CONTEXT.url);
  });

  // @openspec capture#no-field-named
  it("writes nothing into a field by default", () => {
    const draft = generateBasicCard(SELECTION, CONTEXT, DEFAULTS, { now: AT });

    expect(draft.fields.Back).toBe("");
  });

  it("honours the source-URL style", () => {
    const draft = generateBasicCard(
      SELECTION,
      CONTEXT,
      {
        ...DEFAULTS,
        fieldMapping: { sourceUrl: "Back", sourceTitle: "" },
        sourceUrlStyle: "link" as const,
      },
      { now: AT },
    );

    expect(draft.fields.Back).toBe(
      '<a href="https://example.test/france">France — Example</a>',
    );
  });

  it("carries the mapping through a capture too", () => {
    const draft = generateFromCapture(
      {
        text: "Paris is the capital of France.",
        html: "",
        context: CONTEXT.surroundingText,
        heading: "",
        title: CONTEXT.title,
        url: CONTEXT.url,
        warnings: [],
      },
      { ...DEFAULTS, fieldMapping: { sourceUrl: "", sourceTitle: "Back" } },
      { now: AT },
    );

    expect(draft.fields.Back).toBe(CONTEXT.title);
  });
});
