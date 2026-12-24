import { z } from "zod";
import { INTAKE_FIELDS, type IntakeField } from "./intake/fields";
import { MODEL_IDS } from "./pricing/models";
import { SIZES } from "./sizes";
import { QUALITIES, type Task, TASKS, type WorkloadLine, workloadSchema } from "./workload";

export type NumberFieldName = "requestsPerMonth" | "steps" | "inputTokens" | "outputTokens" | "prefixPercent" | "deferrablePercent";

/** A line while someone is editing it. A number box can be empty. */
export type DraftLine = Omit<WorkloadLine, NumberFieldName | "sizeGuessed"> & Record<NumberFieldName, number | null>;

/** The AI never fills in steps, so they are kept apart from the fields it returns. */
export type GuessedField = IntakeField | "steps";

export interface Draft {
  description: string;
  lines: DraftLine[];
  /** For each line id, the fields nobody has confirmed yet. */
  guesses: Record<string, GuessedField[]>;
}

const sized = (task: Task) => {
  const { steps, inputTokens, outputTokens, prefixPercent, alreadyCaching } = SIZES[task];
  return { steps, inputTokens, outputTokens, prefixPercent, alreadyCaching };
};

/** Fills in the measured size for this kind of work, and marks all of it as a guess. */
export function guessSize(line: DraftLine, guesses: GuessedField[]): { line: DraftLine; guesses: GuessedField[] } {
  const agent = SIZES[line.task].steps > 1;
  const filled: GuessedField[] = ["inputTokens", "outputTokens", ...(agent ? (["steps", "prefixPercent", "alreadyCaching"] as const) : [])];
  return { line: { ...line, ...sized(line.task) }, guesses: [...new Set([...guesses.filter((g) => g !== "steps"), ...filled])] };
}

export function blankLine(id: string): DraftLine {
  return {
    id,
    label: "",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: null,
    ...sized("chat"),
    task: "chat",
    quality: "good",
    deferrablePercent: 0,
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
  let guesses = (draft.guesses[id] ?? []).filter((f) => !touched.has(f));
  const lines = draft.lines.map((line) => {
    if (line.id !== id) return line;
    const next = { ...line, ...change };
    if (!change.task || change.task === line.task || !guesses.includes("inputTokens")) {
      if (change.task && guesses.includes("outputTokens")) next.outputTokens = SIZES[change.task].outputTokens;
      return next;
    }
    // A new kind of work brings its own size, except for anything already typed.
    const typedOutput = !guesses.includes("outputTokens");
    const fresh = guessSize(next, guesses.filter((g) => g !== "prefixPercent" && g !== "alreadyCaching"));
    guesses = typedOutput ? fresh.guesses.filter((g) => g !== "outputTokens") : fresh.guesses;
    return typedOutput ? { ...fresh.line, outputTokens: next.outputTokens } : fresh.line;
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
  const named = draft.lines.map((l, i) => {
    const guesses = draft.guesses[l.id] ?? [];
    return { ...l, label: l.label.trim() || `Job ${i + 1}`, sizeGuessed: guesses.includes("inputTokens") || guesses.includes("steps") };
  });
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
        steps: savedNumber.default(1),
        inputTokens: savedNumber,
        outputTokens: savedNumber,
        prefixPercent: savedNumber,
        deferrablePercent: savedNumber,
        alreadyCaching: z.boolean(),
        alreadyBatching: z.boolean(),
      }),
    )
    .min(1),
  guesses: z.record(z.string(), z.array(z.enum([...INTAKE_FIELDS, "steps"]))),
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
