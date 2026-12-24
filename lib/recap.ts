import type { Draft, DraftLine, GuessedField } from "./draft";
import { count } from "./format";
import { getModel } from "./pricing/models";
import { SIZES } from "./sizes";
import type { Task } from "./workload";

const SHORT_NAMES: Record<Task, string> = { chat: "Chat bot", classification: "Tagging", summarisation: "Summaries", code: "Coding", rag: "Document answers", agentic: "AI agent" };

const nameOf = (line: DraftLine) => line.label.trim() || SHORT_NAMES[line.task];
/** Tokens as words, rounded so it doesn't look more exact than it is. */
const words = (tokens: number) => count(Number((tokens * 0.75).toPrecision(2)));

/** The bill being checked, in the three things the dial shows. */
export function recap({ lines, guesses }: Draft) {
  const guessed = (field: GuessedField) => lines.some((l) => guesses[l.id]?.includes(field));
  const models = [...new Set(lines.map((l) => getModel(l.modelId).name))];
  const missing = lines.some((l) => l.requestsPerMonth === null);
  const total = lines.reduce((sum, l) => sum + (l.requestsPerMonth ?? 0), 0);
  return {
    what: { got: lines.length > 1 ? `${lines.length} jobs` : nameOf(lines[0]), guessed: guessed("task") },
    ai: { got: models.length > 1 ? `${models.length} AIs` : models[0], guessed: guessed("modelId") },
    often: { got: missing ? null : `${count(total)} a month`, guessed: guessed("requestsPerMonth") },
  };
}

/** One job in a few words, for a bill with several. */
export const jobLine = (line: DraftLine) => `${nameOf(line)} on ${getModel(line.modelId).name}${line.requestsPerMonth ? `, ${count(line.requestsPerMonth)} a month` : ""}`;

/** The guesses that aren't on the dial but move the bill, as the end of "We guessed". Null when there are none. */
export function otherGuesses({ lines, guesses }: Draft): string | null {
  const has = (field: GuessedField) => lines.some((l) => guesses[l.id]?.includes(field));
  const parts: string[] = [];
  if (lines.length > 1) {
    if (has("inputTokens")) parts.push("how much each job reads");
    if (has("quality")) parts.push("how strong the AI must be");
  } else {
    const [line] = lines;
    if (has("inputTokens") && line.inputTokens) {
      const steps = SIZES[line.task].steps > 1 && line.steps;
      parts.push(steps ? `about ${steps} steps each, reading ${words(line.inputTokens)} words a step` : `each one reads about ${words(line.inputTokens)} words`);
    }
    if (has("quality")) parts.push(line.quality === "frontier" ? "that it needs the strongest AI" : "that it doesn’t need the strongest AI");
  }
  return parts.length ? parts.join(", and ") : null;
}
