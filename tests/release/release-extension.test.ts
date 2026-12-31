// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const script = resolve(".github/scripts/release-extension.sh");
const CHANGELOG =
  "# Changelog\n\n## v0.2.0 (2026-12-31)\n\n- new\n\n## v0.1.0 (2026-12-01)\n\n- old\n";

/** Makes a repository with the files, and a `gh` that knows the released tags. */
function repository(files: Record<string, string>, released: string[] = []) {
  const folder = mkdtempSync(join(tmpdir(), "release-"));
  const all = {
    ...files,
    "bin/gh": `#!/bin/sh\ncase " ${released.join(" ")} " in *" $3 "*) exit 0 ;; esac\nexit 1\n`,
  };
  for (const [name, text] of Object.entries(all)) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), text, { mode: 0o755 });
  }
  execFileSync("git", ["init", "-q"], { cwd: folder });
  execFileSync("git", ["add", "-A"], { cwd: folder });
  return {
    folder,
    run: (...args: string[]) =>
      spawnSync("bash", [script, ...args], {
        cwd: folder,
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${folder}/bin:${process.env.PATH ?? ""}`,
          GITHUB_REPOSITORY: "me/app",
        },
      }),
  };
}

function extension(folder: string, tagFormat = "v$version", extra = "") {
  return {
    [`${folder}package.json`]: '{"version": "0.2.0"}',
    [`${folder}CHANGELOG.md`]: CHANGELOG.replaceAll(
      "## v",
      `## ${tagFormat.replace("$version", "")}`,
    ),
    [`${folder}.cz.toml`]: `[tool.commitizen]\ntag_format = "${tagFormat}"\n${extra}`,
  };
}

describe("finding a version to release", () => {
  it("finds the one that has no release", () => {
    const { stdout, status } = repository(extension(""), ["v0.1.0"]).run(
      "find",
    );
    expect([status, stdout]).toEqual([0, "folder=.\ntag=v0.2.0\n"]);
  });

  it("finds an extension in a folder, with its own tag", () => {
    const { stdout } = repository(extension("extension/", "ext-v$version"), [
      "v0.2.0",
    ]).run("find");
    expect(stdout).toBe("folder=extension\ntag=ext-v0.2.0\n");
  });

  it("finds nothing when the version is released", () => {
    const { stdout, status } = repository(extension(""), ["v0.2.0"]).run(
      "find",
    );
    expect([status, stdout]).toEqual([0, ""]);
  });

  it("finds nothing when it was released under an older tag", () => {
    const files = extension(
      "",
      "ext-v$version",
      'legacy_tag_formats = ["v$version"]\n',
    );
    expect(repository(files, ["v0.2.0"]).run("find").stdout).toBe("");
  });

  it("finds nothing before the first make release", () => {
    const files = Object.fromEntries(
      Object.entries(extension("")).filter(([name]) => name !== "CHANGELOG.md"),
    );
    const { stdout, status } = repository(files).run("find");
    expect([status, stdout]).toEqual([0, ""]);
  });

  it("fails for a version without a section, and names both", () => {
    const files = { ...extension(""), "package.json": '{"version": "0.3.0"}' };
    const { stderr, status } = repository(files).run("find");
    expect(status).toBe(1);
    expect(stderr).toContain("CHANGELOG.md has no section for v0.3.0");
  });
});

it("gives the version's own section as the notes", () => {
  const { stdout } = repository(extension("")).run("notes", ".", "v0.2.0");
  expect(stdout.trim()).toBe("- new");
});

describe("telling installed copies", () => {
  function updates(gecko: object) {
    const { folder, run } = repository({
      "manifest.json": JSON.stringify({
        version: "0.2.0",
        browser_specific_settings: { gecko: { id: "a@b", ...gecko } },
      }),
    });
    const done = run(
      "updates",
      "manifest.json",
      "ext-v0.2.0",
      "a.xpi",
      "out.json",
    );
    const out = join(folder, "out.json");
    return {
      ...done,
      json: existsSync(out)
        ? (JSON.parse(readFileSync(out, "utf8")) as unknown)
        : null,
    };
  }

  it("writes the version for the branch in the update address", () => {
    const { stdout, json } = updates({
      update_url:
        "https://raw.githubusercontent.com/me/app/ext-updates/updates.json",
    });
    expect(stdout).toBe("branch=ext-updates\n");
    expect(json).toEqual({
      addons: {
        "a@b": {
          updates: [
            {
              version: "0.2.0",
              update_link:
                "https://github.com/me/app/releases/download/ext-v0.2.0/a.xpi",
            },
          ],
        },
      },
    });
  });

  it("does nothing without an update address", () => {
    const { stdout, status, json } = updates({});
    expect([status, stdout, json]).toEqual([0, "", null]);
  });

  it("warns about an address that is not this repository's", () => {
    const { stdout, stderr, json } = updates({
      update_url: "https://example.com/updates.json",
    });
    expect([stdout, json]).toEqual(["", null]);
    expect(stderr).toContain("https://example.com/updates.json");
  });
});

describe("the release workflow", () => {
  // A repository that got the script from frip has it without the executable bit.
  it("runs the script with bash, and stops when it fails", () => {
    const lines = readFileSync(
      ".github/workflows/release-extension.yml",
      "utf8",
    )
      .split("\n")
      .map((line) => line.trim());
    const calls = lines.filter(
      (line) =>
        line.includes("scripts/release-extension.sh ") && !line.startsWith("#"),
    );
    expect(calls).toHaveLength(3);
    for (const call of calls) {
      expect(call).toMatch(/^bash \.github\/scripts\//);
    }
    expect(lines.filter((line) => line === "set -o pipefail")).toHaveLength(2);
  });
});
