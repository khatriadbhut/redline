import { z } from "zod";
import { MODEL_IDS } from "../pricing/models";
import { MAX_LINES, QUALITIES, TASKS, type WorkloadLine, workloadLineSchema } from "../workload";

/** Fields the reader can state or the model can infer. */
export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "prefixPercent",
  "deferrablePercent",
  "alreadyCaching",
  "alreadyBatching",
] as const;
export type IntakeField = (typeof INTAKE_FIELDS)[number];

const intakeLineSchema = z.object({
  label: z.string().describe("2 to 4 plain words naming the job, such as 'Support bot'"),
  modelId: z.enum(MODEL_IDS),
  requestsPerMonth: z.number().int(),
  inputTokens: z.number().int().describe("Average per request, including the repeated part"),
  outputTokens: z.number().int().describe("Average per request"),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  prefixPercent: z.number().int().describe("0-100. Share of input that is identical in every request"),
  deferrablePercent: z.number().int().describe("0-100. Share of requests that can wait 24 hours"),
  alreadyCaching: z.boolean(),
  alreadyBatching: z.boolean(),
  stated: z
    .array(z.object({ field: z.enum(INTAKE_FIELDS), quote: z.string() }))
    .describe("Only fields the visitor stated, each with the exact words copied from their text"),
});

export const intakeSchema = z.object({ lines: z.array(intakeLineSchema).max(MAX_LINES) });

export const intakeJsonSchema = z.toJSONSchema(intakeSchema);

export interface IntakeLine {
  line: WorkloadLine;
  inferred: IntakeField[];
}

export type IntakeResult = { ok: true; lines: IntakeLine[] } | { ok: false; reason: "invalid" | "no-workload" };

const squash = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Turns the model's raw reply into lines the form can use, or rejects it.
 * A field only counts as stated when the quote given for it really is in what the visitor wrote.
 */
export function parseIntake(raw: string, visitorText: string): IntakeResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  const parsed = intakeSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  if (parsed.data.lines.length === 0) return { ok: false, reason: "no-workload" };

  const source = squash(visitorText);
  const lines: IntakeLine[] = [];
  for (const [i, { stated, ...fields }] of parsed.data.lines.entries()) {
    const line = workloadLineSchema.safeParse({ ...fields, label: fields.label.trim().slice(0, 60), id: `line-${i + 1}` });
    if (!line.success) return { ok: false, reason: "invalid" };
    const proven = new Set(stated.filter((s) => squash(s.quote) && source.includes(squash(s.quote))).map((s) => s.field));
    lines.push({ line: line.data, inferred: INTAKE_FIELDS.filter((f) => !proven.has(f)) });
  }
  return { ok: true, lines };
}
