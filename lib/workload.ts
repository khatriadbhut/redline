import { z } from "zod";
import { MODEL_IDS } from "./pricing/models";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export type Task = (typeof TASKS)[number];

export const TASK_LABELS: Record<Task, string> = {
  chat: "Chat",
  classification: "Classification or extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "Q&A over documents (RAG)",
  agentic: "Agent with several steps",
};

/** The same tasks, worded to sit inside a sentence. */
export const TASK_PHRASES: Record<Task, string> = {
  chat: "chat",
  classification: "classification",
  summarisation: "summarising",
  code: "writing code",
  rag: "answering from documents",
  agentic: "multi-step agents",
};

export const QUALITIES = ["frontier", "good", "cheapest"] as const;
export type Quality = (typeof QUALITIES)[number];

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export const MAX_LINES = 8;

const wholeNumber = (what: string, min: number, max: number) =>
  z
    .number({ error: `Enter ${what} as a number.` })
    .int(`${what[0].toUpperCase()}${what.slice(1)} must be a whole number.`)
    .min(min, `${what[0].toUpperCase()}${what.slice(1)} must be at least ${min.toLocaleString("en-US")}.`)
    .max(max, `${what[0].toUpperCase()}${what.slice(1)} can be at most ${max.toLocaleString("en-US")}.`);

const share = (what: string) => wholeNumber(what, 0, 100);

/** Text without control characters. Postgres refuses to store a null character, even escaped inside JSON. */
export const plainText = () => z.string().overwrite((text) => text.replace(/\p{Cc}/gu, " ").trim());

export const workloadLineSchema = z.object({
  id: z.string().regex(/^[\w-]{1,40}$/),
  label: plainText().min(1, "Give this line a name.").max(60, "Keep the name under 60 characters."),
  modelId: z.enum(MODEL_IDS, { error: "Pick the model you use today." }),
  requestsPerMonth: wholeNumber("requests per month", 1, 10_000_000_000),
  inputTokens: wholeNumber("input tokens", 1, 2_000_000),
  outputTokens: wholeNumber("output tokens", 1, 400_000),
  /** Model calls for each request. Left out for anything but agents, where it means 1. */
  steps: wholeNumber("steps", 1, 1_000).optional(),
  /** True when nobody gave the size, so the bill is shown as a range. */
  sizeGuessed: z.boolean().optional(),
  task: z.enum(TASKS, { error: "Pick the kind of task." }),
  quality: z.enum(QUALITIES, { error: "Pick how good it has to be." }),
  prefixPercent: share("repeated share"),
  deferrablePercent: share("share that can wait"),
  alreadyCaching: z.boolean(),
  alreadyBatching: z.boolean(),
});

export type WorkloadLine = z.infer<typeof workloadLineSchema>;

export const workloadSchema = z
  .array(workloadLineSchema)
  .min(1, "Add at least one line.")
  .max(MAX_LINES, `A bill can have up to ${MAX_LINES} lines.`);
