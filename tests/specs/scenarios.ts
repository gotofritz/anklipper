// Matches OpenSpec's scenarios to the tests that name them.
//
// The scenarios come from `openspec show --json`, so only what OpenSpec itself
// parses counts. A test covers one with a comment on a line of its own:
//
//     // @openspec <area>#<scenario>
//     // @openspec <area>#<requirement>#<scenario>
//
// The second form is for two requirements that share a scenario's name. The
// comments are read without running the tests, so a partial run cannot hide a
// missing one.
import { execFile } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const OPENSPEC = resolve("node_modules/.bin/openspec");
const REFERENCE = /^\s*\/\/\s*@openspec\s+(\S+)\s*$/;

export interface Scenario {
  readonly area: string;
  readonly requirement: string;
  readonly name: string;
}

export interface Reference {
  readonly target: string;
  readonly where: string;
}

/** Runs openspec in the repository and returns what it printed. */
export async function openspec(...args: string[]): Promise<string> {
  const { stdout } = await run(OPENSPEC, args, {
    env: { ...process.env, OPENSPEC_TELEMETRY: "0" },
    maxBuffer: 16 * 1024 * 1024,
  });
  return stdout;
}

/** Every scenario of every spec, as OpenSpec reads them. */
export async function specScenarios(): Promise<Scenario[]> {
  const list = JSON.parse(await openspec("list", "--specs", "--json")) as {
    specs: { id: string }[];
  };
  const specs = await Promise.all(
    list.specs.map(async ({ id }) => {
      const spec = JSON.parse(
        await openspec("show", id, "--type", "spec", "--json"),
      ) as {
        requirements: { name: string; scenarios: { name: string }[] }[];
      };
      return spec.requirements.flatMap((requirement) =>
        requirement.scenarios.map(({ name }) => ({
          area: id,
          requirement: requirement.name,
          name,
        })),
      );
    }),
  );
  return specs.flat();
}

/** Every `@openspec` comment in the test files under `folders`. */
export function references(root: string, folders: string[]): Reference[] {
  return folders.flatMap((folder) =>
    readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".test.ts"))
      .sort()
      .flatMap((file) => {
        const path = join(root, folder, file);
        return readFileSync(path, "utf8")
          .split("\n")
          .flatMap((line, index) => {
            const target = REFERENCE.exec(line)?.[1];
            return target === undefined
              ? []
              : [{ target, where: `${relative(root, path)}:${index + 1}` }];
          });
      }),
  );
}

/** Lower case, with every run of other characters a hyphen. */
export function slug(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

function names(scenario: Scenario): { short: string; full: string } {
  const { area, requirement, name } = scenario;
  return {
    short: `${area}#${slug(name)}`,
    full: `${area}#${slug(requirement)}#${slug(name)}`,
  };
}

/** Scenarios with no test, and references that do not name one scenario. */
export function problems(scenarios: Scenario[], refs: Reference[]): string[] {
  const byName = new Map<string, Scenario[]>();
  for (const scenario of scenarios) {
    for (const name of Object.values(names(scenario))) {
      byName.set(name, [...(byName.get(name) ?? []), scenario]);
    }
  }

  const tested = new Set<Scenario>();
  const found: string[] = [];
  for (const { target, where } of refs) {
    const [match, ...others] = byName.get(target) ?? [];
    if (match === undefined) {
      found.push(`${target} (${where}): no such scenario`);
    } else if (others.length > 0) {
      const full = [match, ...others].map((s) => names(s).full).join(" or ");
      found.push(`${target} (${where}): ambiguous, use ${full}`);
    } else {
      tested.add(match);
    }
  }

  for (const scenario of scenarios) {
    if (tested.has(scenario)) continue;
    const { short, full } = names(scenario);
    const target = byName.get(short)?.length === 1 ? short : full;
    found.push(`no test for a scenario: add // @openspec ${target}`);
  }
  return found;
}
