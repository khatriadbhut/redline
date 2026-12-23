import { z } from "zod";
import { getModel, MODEL_IDS } from "../pricing/models";
import { MAX_LINES, QUALITIES, TASKS, type WorkloadLine, workloadLineSchema } from "../workload";
import { INTAKE_FIELDS, type IntakeField } from "./fields";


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

/**
 * zod gives every whole number the limits of a safe integer, and Gemini refuses the entire request when it sees them.
 * Real limits are checked in code afterwards.
 */
export const intakeJsonSchema = z.toJSONSchema(intakeSchema, {
  override: ({ jsonSchema }) => {
    if (jsonSchema.minimum === Number.MIN_SAFE_INTEGER) delete jsonSchema.minimum;
    if (jsonSchema.maximum === Number.MAX_SAFE_INTEGER) delete jsonSchema.maximum;
  },
});

export interface IntakeLine {
  line: WorkloadLine;
  inferred: IntakeField[];
}

export type IntakeResult = { ok: true; lines: IntakeLine[] } | { ok: false; reason: "invalid" | "no-workload" };

/** For these, "long system prompt" is a hint and not a number, so the quote has to contain a digit. */
const COUNTS: ReadonlySet<IntakeField> = new Set(["requestsPerMonth", "inputTokens", "outputTokens"]);

const squash = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

const lettersAndDigits = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** "Sonnet 4.6" names Claude Sonnet 4.6. "Claude" and "GPT-4-class" don't name anything exactly. */
function namesModel(quote: string, modelId: string): boolean {
  const { name } = getModel(modelId);
  const withoutMaker = name.replace(/^(Claude|Gemini|DeepSeek|Mistral)\s+/, "").replace(/\s*\(.*\)$/, "");
  return lettersAndDigits(quote).includes(lettersAndDigits(withoutMaker));
}

function isProof({ field, quote }: { field: IntakeField; quote: string }, modelId: string, source: string): boolean {
  const words = squash(quote);
  if (!words || !source.includes(words)) return false;
  if (COUNTS.has(field)) return /\d/.test(words);
  return field !== "modelId" || namesModel(words, modelId);
}

/**
 * Turns the model's raw reply into lines the form can use, or rejects it.
 * A field only counts as stated when the quote given for it really is in what the visitor wrote,
 * when a count's quote has a number in it, and when a model's quote really names that model.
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
    const proven = new Set(stated.filter((claim) => isProof(claim, fields.modelId, source)).map((s) => s.field));
    lines.push({ line: line.data, inferred: INTAKE_FIELDS.filter((f) => !proven.has(f)) });
  }
  return { ok: true, lines };
}
