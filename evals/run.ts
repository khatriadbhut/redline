/**
 * Runs the intake prompt against evals/cases.json and scores it.
 *
 *   npm run eval                 calls the production model, needs GEMINI_API_KEY
 *   npm run eval -- --via agy    same prompt and schema through the agy CLI, no key needed, different model
 *   npm run eval -- --replies f  scores replies collected elsewhere: a JSON object of case id to raw text
 *   npm run eval -- --only id    one case
 */
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { INTAKE_MODEL, readDescription } from "../lib/intake/llm";
import { INTAKE_SYSTEM_PROMPT, intakeUserPrompt } from "../lib/intake/prompt";
import type { IntakeField } from "../lib/intake/fields";
import { intakeJsonSchema, type IntakeLine, parseIntake } from "../lib/intake/schema";

type Expected = string | number | boolean | { min: number; max: number } | { oneOf: (string | number)[] };
export interface Case {
  id: string;
  input: string;
  why: string;
  lines: { match: string; expect: Partial<Record<IntakeField, Expected>>; stated: IntakeField[]; inferred: IntakeField[] }[];
}

const AGY_MODEL = "gemini-helium-low";
const PARALLEL = 11;
const args = process.argv.slice(2);
const option = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const savedReplies = option("--replies");
const replies = savedReplies ? (JSON.parse(readFileSync(savedReplies, "utf8")) as Record<string, string>) : null;
const via = option("--via") ?? "gemini";

/** agy can read files, so it runs in an empty folder where it can't find the expected answers. */
const emptyFolder = mkdtempSync(join(tmpdir(), "redline-eval-"));

function askAgy(input: string): Promise<string> {
  const prompt = `${INTAKE_SYSTEM_PROMPT}\n\nReply with JSON only. Use no tools.\n\n${intakeUserPrompt(input)}`;
  const flags = ["-p", prompt, "--mode", "plan", "--model", AGY_MODEL, "--json-schema", JSON.stringify(intakeJsonSchema), "--output-format", "json", "--print-timeout", "55s"];
  return new Promise((resolve, reject) => {
    const child = execFile("agy", flags, { maxBuffer: 5_000_000, cwd: emptyFolder }, (error, stdout) => {
      if (error) return reject(error);
      const reply = JSON.parse(stdout) as { response?: string; structured_output?: unknown };
      resolve(reply.structured_output ? JSON.stringify(reply.structured_output) : (reply.response ?? "").replace(/^\s*```(?:json)?|```\s*$/g, ""));
    });
    child.stdin?.end();
  });
}

async function ask(input: string): Promise<string> {
  if (via === "agy") return askAgy(input);
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("Set GEMINI_API_KEY, or use --via agy.");
  const reply = await readDescription(input, key);
  if (!reply.ok) throw new Error(reply.reason);
  return reply.text;
}

function matches(actual: string | number | boolean, expected: Expected): boolean {
  if (typeof expected !== "object") return actual === expected;
  if ("oneOf" in expected) return expected.oneOf.includes(actual as string | number);
  return typeof actual === "number" && actual >= expected.min && actual <= expected.max;
}

/** The expected line that fits an actual one best: by name first, then by how many values agree. */
function pair(expected: Case["lines"][number], pool: IntakeLine[]): IntakeLine | undefined {
  const agreeing = (l: IntakeLine) =>
    Object.entries(expected.expect).filter(([f, e]) => matches(l.line[f as IntakeField], e as Expected)).length +
    (`${l.line.label} ${l.line.task} ${l.line.modelId}`.toLowerCase().includes(expected.match) ? 2 : 0);
  return [...pool].sort((a, b) => agreeing(b) - agreeing(a))[0];
}

export function score(c: Case, raw: string) {
  const misses: string[] = [];
  let checks = 1;
  const result = parseIntake(raw, c.input);
  if (c.lines.length === 0) {
    if (result.ok) misses.push(`expected no lines, got ${result.lines.length}`);
    else if (result.reason !== "no-workload") misses.push(`expected no lines, got ${result.reason}`);
    return { checks, misses };
  }
  if (!result.ok) return { checks, misses: [`reply rejected: ${result.reason}`] };
  if (result.lines.length !== c.lines.length) misses.push(`expected ${c.lines.length} lines, got ${result.lines.length}`);

  const pool = [...result.lines];
  for (const expected of c.lines) {
    const actual = pair(expected, pool);
    if (!actual) continue;
    pool.splice(pool.indexOf(actual), 1);
    for (const [field, want] of Object.entries(expected.expect) as [IntakeField, Expected][]) {
      checks++;
      const got = actual.line[field];
      if (!matches(got, want)) misses.push(`${expected.match}.${field}: wanted ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
    }
    for (const field of expected.stated) {
      checks++;
      if (actual.inferred.includes(field)) misses.push(`${expected.match}.${field}: visitor said it, marked as inferred`);
    }
    for (const field of expected.inferred) {
      checks++;
      if (!actual.inferred.includes(field)) misses.push(`${expected.match}.${field}: guessed, but marked as stated`);
    }
  }
  return { checks, misses };
}

async function main() {
  const all = JSON.parse(readFileSync(join(import.meta.dirname, "cases.json"), "utf8")) as Case[];
  const cases = option("--only") ? all.filter((c) => c.id === option("--only")) : all;
  const started = Date.now();
  const results: { id: string; checks: number; misses: string[]; raw: string }[] = [];

  const queue = [...cases];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let c = queue.shift(); c; c = queue.shift()) {
        const raw = replies ? (replies[c.id] ?? "no reply") : await ask(c.input).catch((e: unknown) => `call failed: ${e instanceof Error ? e.message.slice(0, 120) : e}`);
        results.push({ id: c.id, raw, ...score(c, raw) });
      }
    }),
  );

  results.sort((a, b) => cases.findIndex((c) => c.id === a.id) - cases.findIndex((c) => c.id === b.id));
  const checks = results.reduce((n, r) => n + r.checks, 0);
  const missed = results.reduce((n, r) => n + r.misses.length, 0);
  const clean = results.filter((r) => r.misses.length === 0).length;
  for (const r of results) {
    console.log(`${r.misses.length ? "MISS" : "ok  "} ${r.id}`);
    for (const m of r.misses) console.log(`       ${m}`);
  }
  const summary = {
    model: via === "agy" ? `${AGY_MODEL} via agy` : INTAKE_MODEL,
    ranAt: new Date().toISOString(),
    seconds: Math.round((Date.now() - started) / 1000),
    cases: results.length,
    casesClean: clean,
    checks,
    checksPassed: checks - missed,
  };
  console.log("\n", summary);
  if (!option("--only")) {
    mkdirSync(join(import.meta.dirname, "results"), { recursive: true });
    writeFileSync(join(import.meta.dirname, `results/${option("--save") ?? "latest"}.json`), JSON.stringify({ summary, results }, null, 2));
  }
}

if (process.argv[1]?.endsWith("run.ts")) void main();
