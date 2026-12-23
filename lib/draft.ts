import { z } from "zod";
import { INTAKE_FIELDS, type IntakeField } from "./intake/fields";
import { MODEL_IDS } from "./pricing/models";
import { QUALITIES, type Task, TASKS, type WorkloadLine, workloadSchema } from "./workload";

export type NumberFieldName = "requestsPerMonth" | "inputTokens" | "outputTokens" | "prefixPercent" | "deferrablePercent";

/** A line while someone is editing it. A number box can be empty. */
export type DraftLine = Omit<WorkloadLine, NumberFieldName> & Record<NumberFieldName, number | null>;

export interface Draft {
  description: string;
  lines: DraftLine[];
  /** For each line id, the fields nobody has confirmed yet. */
  guesses: Record<string, IntakeField[]>;
}

/** Typical tokens per request, used until someone types their own. The intake prompt uses the same numbers. */
export const TYPICAL_TOKENS: Record<Task, { inputTokens: number; outputTokens: number }> = {
  chat: { inputTokens: 1_500, outputTokens: 300 },
  classification: { inputTokens: 600, outputTokens: 30 },
  summarisation: { inputTokens: 3_000, outputTokens: 300 },
  code: { inputTokens: 4_000, outputTokens: 800 },
  rag: { inputTokens: 4_000, outputTokens: 350 },
  agentic: { inputTokens: 8_000, outputTokens: 800 },
};

export function blankLine(id: string): DraftLine {
  return {
    id,
    label: "",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: null,
    ...TYPICAL_TOKENS.chat,
    task: "chat",
    quality: "good",
    prefixPercent: 0,
    deferrablePercent: 0,
    alreadyCaching: false,
    alreadyBatching: false,
  };
}

export const EMPTY_DRAFT: Draft = {
  description: "",
  lines: [blankLine("line-1")],
  guesses: { "line-1": ["inputTokens", "outputTokens"] },
};

/** Applies an edit. Anything the person touches stops being a guess, and a new task refreshes token guesses. */
export function editLine(draft: Draft, id: string, change: Partial<DraftLine>): Draft {
  const touched = new Set(Object.keys(change));
  const guesses = (draft.guesses[id] ?? []).filter((f) => !touched.has(f));
  const lines = draft.lines.map((line) => {
    if (line.id !== id) return line;
    const next = { ...line, ...change };
    if (change.task && guesses.includes("inputTokens")) next.inputTokens = TYPICAL_TOKENS[change.task].inputTokens;
    if (change.task && guesses.includes("outputTokens")) next.outputTokens = TYPICAL_TOKENS[change.task].outputTokens;
    return next;
  });
  return { ...draft, lines, guesses: { ...draft.guesses, [id]: guesses } };
}

export function addLine(draft: Draft): Draft {
  const taken = draft.lines.map((l) => Number(l.id.split("-").pop()) || 0);
  const id = `line-${Math.max(0, ...taken) + 1}`;
  return { ...draft, lines: [...draft.lines, blankLine(id)], guesses: { ...draft.guesses, [id]: ["inputTokens", "outputTokens"] } };
}

export function removeLine(draft: Draft, id: string): Draft {
  const lines = draft.lines.filter((l) => l.id !== id);
  return lines.length ? { ...draft, lines } : { ...EMPTY_DRAFT, description: draft.description };
}

export type DraftCheck = { ok: true; lines: WorkloadLine[] } | { ok: false; errors: Record<string, string> };

/** Errors are keyed "0.inputTokens": line position, then field. */
export function checkDraft(draft: Draft): DraftCheck {
  const named = draft.lines.map((l, i) => ({ ...l, label: l.label.trim() || `Job ${i + 1}` }));
  const parsed = workloadSchema.safeParse(named);
  if (parsed.success) return { ok: true, lines: parsed.data };
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) errors[issue.path.join(".")] ??= issue.message;
  return { ok: false, errors };
}

const savedNumber = z.number().nullable();

const savedDraftSchema = z.object({
  description: z.string(),
  lines: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string(),
        modelId: z.enum(MODEL_IDS),
        task: z.enum(TASKS),
        quality: z.enum(QUALITIES),
        requestsPerMonth: savedNumber,
        inputTokens: savedNumber,
        outputTokens: savedNumber,
        prefixPercent: savedNumber,
        deferrablePercent: savedNumber,
        alreadyCaching: z.boolean(),
        alreadyBatching: z.boolean(),
      }),
    )
    .min(1),
  guesses: z.record(z.string(), z.array(z.enum(INTAKE_FIELDS))),
});

/** Reads a saved draft, or returns null if it was written by an older version or damaged. */
export function readDraft(raw: string | null): Draft | null {
  if (!raw) return null;
  try {
    return savedDraftSchema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}
