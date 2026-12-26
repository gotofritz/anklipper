// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const script = resolve("mk/typescript/audit.sh");

interface Advisory {
  module_name: string;
  severity: string;
  patched_versions: string;
  url: string;
}

function advisory(severity: string, patched = ">=2.0.0"): Advisory {
  return {
    module_name: `pkg-${severity}`,
    severity,
    patched_versions: patched,
    url: `https://github.com/advisories/${severity}`,
  };
}

function report(advisories: Advisory[], total = 10): string {
  return JSON.stringify({
    advisories: Object.fromEntries(advisories.map((a, i) => [i, a])),
    metadata: { totalDependencies: total },
  });
}

/** Runs the script with a pnpm that answers `output`. */
function audit(output: string, env: Record<string, string> = {}) {
  const bin = mkdtempSync(join(tmpdir(), "audit-"));
  writeFileSync(join(bin, "answer"), output);
  writeFileSync(
    join(bin, "pnpm"),
    `#!/bin/sh\ncat "${join(bin, "answer")}"\nexit 1\n`,
  );
  chmodSync(join(bin, "pnpm"), 0o755);
  const run = spawnSync("bash", [script], {
    encoding: "utf8",
    env: { ...process.env, ...env, PATH: `${bin}:${process.env.PATH ?? ""}` },
  });
  return { status: run.status, output: run.stdout + run.stderr };
}

describe("make audit", () => {
  it("passes when nothing is known", () => {
    const run = audit(report([]));
    expect(run.output).toContain("10 packages");
    expect(run.status).toBe(0);
  });

  it.each(["high", "critical"])("fails for a %s one, and names it", (level) => {
    const run = audit(report([advisory(level)]));
    expect(run.output).toContain(`${level}: pkg-${level}, fixed in >=2.0.0`);
    expect(run.output).toContain(`https://github.com/advisories/${level}`);
    expect(run.status).toBe(1);
  });

  it("says when there is no fix", () => {
    expect(audit(report([advisory("high", "<0.0.0")])).output).toContain(
      "high: pkg-high, no fix yet",
    );
  });

  it("counts the lower ones and passes", () => {
    const run = audit(report([advisory("moderate"), advisory("low")]));
    expect(run.output).toContain("2 less severe");
    expect(run.status).toBe(0);
  });

  it("can be stricter", () => {
    const run = audit(report([advisory("moderate")]), {
      AUDIT_LEVEL: "moderate",
    });
    expect(run.output).toContain("moderate: pkg-moderate");
    expect(run.status).toBe(1);
  });

  it("refuses a level that does not exist", () => {
    const run = audit(report([]), { AUDIT_LEVEL: "hihg" });
    expect(run.output).toContain("AUDIT_LEVEL");
    expect(run.status).toBe(1);
  });

  // pnpm says "No known vulnerabilities found" about a lockfile too old to read.
  it.each([
    ["no package was read", report([], 0)],
    [
      "the registry refuses",
      '{"error":{"code":"ERR_PNPM_AUDIT_BAD_RESPONSE"}}',
    ],
    ["there is no answer", ""],
  ])("fails when %s", (_, output) => {
    const run = audit(output);
    expect(run.output).toContain("nothing was audited");
    expect(run.status).toBe(1);
  });
});

/** The script of the last step of the shared workflow. */
function lastStep(): string {
  const text = readFileSync(".github/workflows/audit-javascript.yml", "utf8");
  const [, body = ""] = text.split(/\n {8}run: \|\n(?![\s\S]*\n {8}run: \|\n)/);
  return body.replace(/^ {10}/gm, "");
}

describe("the audit workflow", () => {
  function repository(files: Record<string, string>): string {
    const dir = mkdtempSync(join(tmpdir(), "repo-"));
    execFileSync("git", ["init", "-q"], { cwd: dir });
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), text);
    }
    execFileSync("git", ["add", "."], { cwd: dir });
    return dir;
  }
  function run(files: Record<string, string>) {
    const result = spawnSync("bash", ["-e", "-c", lastStep()], {
      cwd: repository(files),
      encoding: "utf8",
    });
    return { status: result.status, output: result.stdout + result.stderr };
  }

  it("audits every project, also after one fails", () => {
    const result = run({
      "a/pnpm-lock.yaml": "",
      "a/Makefile": "audit:\n\t@exit 1\n",
      "b/c/pnpm-lock.yaml": "",
      "b/c/Makefile": "audit:\n\t@echo audited b\n",
    });
    expect(result.output).toContain("::error::make audit failed in a\n");
    expect(result.output).toContain("audited b");
    expect(result.status).toBe(1);
  });

  it("passes when they all do", () => {
    const files = { "pnpm-lock.yaml": "", Makefile: "audit:\n\t@echo ok\n" };
    expect(run(files).status).toBe(0);
  });

  it("fails when there is no project", () => {
    const result = run({ "README.md": "" });
    expect(result.output).toContain("nothing was audited");
    expect(result.status).toBe(1);
  });
});
