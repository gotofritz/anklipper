import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  openspec,
  problems,
  references,
  slug,
  specScenarios,
  type Scenario,
} from "./scenarios";

const EDITED: Scenario = {
  area: "drafts",
  requirement: "The card is kept",
  name: "Edits",
};
const at = (target: string) => ({ target, where: "a.test.ts:1" });

describe("matching scenarios to tests", () => {
  it("finds nothing wrong when each scenario has a test", () => {
    expect(problems([EDITED], [at("drafts#edits")])).toEqual([]);
    expect(problems([EDITED], [at("drafts#the-card-is-kept#edits")])).toEqual(
      [],
    );
  });

  it("names the comment to add for a scenario with no test", () => {
    expect(problems([EDITED], [])).toEqual([
      "no test for a scenario: add // @openspec drafts#edits",
    ]);
  });

  it("names a reference to no scenario, and where it is", () => {
    expect(problems([EDITED], [at("drafts#edits"), at("drafts#edit")])).toEqual(
      ["drafts#edit (a.test.ts:1): no such scenario"],
    );
  });

  it("wants the requirement when two share a scenario's name", () => {
    const other = { ...EDITED, requirement: "Discarding" };

    expect(problems([EDITED, other], [at("drafts#edits")])).toEqual([
      "drafts#edits (a.test.ts:1): ambiguous, use drafts#the-card-is-kept#edits or drafts#discarding#edits",
      "no test for a scenario: add // @openspec drafts#the-card-is-kept#edits",
      "no test for a scenario: add // @openspec drafts#discarding#edits",
    ]);
  });

  it("writes a name in lower case with hyphens", () => {
    expect(slug("Anki's address: `127.0.0.1`")).toBe(
      "anki-s-address-127-0-0-1",
    );
  });

  it("reads comments on lines of their own, in test files only", () => {
    const root = mkdtempSync(join(tmpdir(), "specs-"));
    mkdirSync(join(root, "src/deep"), { recursive: true });
    writeFileSync(
      join(root, "src/deep/a.test.ts"),
      '\n  // @openspec drafts#edits\n  it("x", () => {}); // @openspec no#no\n',
    );
    writeFileSync(join(root, "src/a.ts"), "// @openspec no#no\n");

    expect(references(root, ["src"])).toEqual([
      { target: "drafts#edits", where: "src/deep/a.test.ts:2" },
    ]);
  });
});

// Each of these starts openspec, once for each spec: slower than a unit test.
const SLOW = 60_000;

describe("openspec/specs", () => {
  it("is valid", { timeout: SLOW }, async () => {
    await expect(
      openspec("validate", "--specs", "--strict", "--no-interactive"),
    ).resolves.toContain("0 failed");
  });

  it("has a test for every scenario", { timeout: SLOW }, async () => {
    const scenarios = await specScenarios();

    expect(scenarios).not.toEqual([]);
    expect(
      problems(scenarios, references(resolve("."), ["src", "tests"])),
    ).toEqual([]);
  });
});
