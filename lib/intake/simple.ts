import { blankLine, type Draft, type DraftLine, TYPICAL_TOKENS } from "../draft";
import { readNumber } from "../number";
import { MODELS } from "../pricing/models";
import type { Task } from "../workload";
import type { IntakeField } from "./fields";

/**
 * A reader with no AI in it, for when the real one can't be reached. It finds a model name, a number with a period, and
 * a few telling words. Whatever it doesn't find in the text is marked as a guess, or left empty for the person to fill.
 */

/** Checked in this order: "a coding agent" is code first, and "tags chats" is tagging. */
const TASK_WORDS: [Task, RegExp, string][] = [
  ["code", /\b(cod(e|es|ing)|pull requests?|prs?|programming|developers?|bugs?)\b/, "Coding"],
  ["classification", /\b(tag(s|ging)?|classif\w*|categor\w*|label(s|ling|ing)?|sort(s|ing)?|extract\w*|moderat\w*|spam)\b/, "Tagging"],
  ["summarisation", /\bsummar\w*\b/, "Summaries"],
  ["rag", /\b(documents?|docs|contracts?|pdfs?|knowledge base|help.?cent(re|er)|search(es)?)\b/, "Document answers"],
  ["agentic", /\b(agents?|automat\w*|apply|applies|applying|book(s|ing)?|browse\w*|research\w*|scrap\w*)\b/, "AI agent"],
  ["chat", /\b(chat\w*|support|customers?|bot|assistant|conversations?|messages?|questions?)\b/, "Chat bot"],
];

const A_MONTH: [RegExp, number][] = [
  [/^(minutes?|mins?)/, 43_200],
  [/^(hours?|hourly|hrs?)/, 720],
  [/^(days?|daily|nights?|nightly)/, 30],
  [/^(weeks?|weekly)/, 52 / 12],
  [/^(months?|monthly)/, 1],
  [/^(years?|yearly)/, 1 / 12],
];

const tokens = (text: string) => text.toLowerCase().match(/[a-z]+\d[\w.]*|\d+(?:\.\d+)?[a-z]*|[a-z]+/g) ?? [];

/** Every word of the name, in any order ("gpt astra 6.3"), or else one word that only that family uses ("opus"). */
function findModel(words: Set<string>) {
  const named = MODELS.map((model) => ({ model, parts: tokens(model.name) }));
  const full = named.filter(({ parts }) => parts.every((p) => words.has(p))).sort((a, b) => b.parts.length - a.parts.length)[0];
  if (full) return { model: full.model, parts: full.parts, sure: true };
  const common = new Set(["gpt", "claude", "gemini", "mistral", "deepseek", "open", "large", "small", "pro", "mini", "flash", "lite", "meta", "oss"]);
  const partly = named.find(({ model, parts }) => model.status === "current" && parts.some((p) => /^[a-z]{3,}$/.test(p) && !common.has(p) && words.has(p)));
  return partly && { model: partly.model, parts: partly.parts, sure: false };
}

/** "100 jobs per day" is 3,000 a month. "60 runs each a day" is unknown, because it depends on how many people there are. */
function findCount(text: string): number | null {
  const pattern = /(?<![\w.-])(\d[\d,]*(?:\.\d+)?\s?[km]?)\b((?:\s+(?!\d)[\w'-]+){0,4}?)\s*(?:\/|\b(?:an?|per|every|each)\s+)?\s*\b(minutes?|mins?|hours?|hourly|hrs?|days?|daily|nights?|nightly|weeks?|weekly|months?|monthly|years?|yearly)\b/gi;
  for (const [, number, between, period] of text.matchAll(pattern)) {
    if (/\b(each|per (user|person|customer|engineer))\b/i.test(between)) continue;
    const n = readNumber(number);
    const times = A_MONTH.find(([word]) => word.test(period.toLowerCase()))?.[1];
    if (n && times) return Math.max(1, Math.round(n * times));
  }
  // "Everyday, 100 jobs": the period is somewhere else in the text, so it only counts if there is one number to go with it.
  const alone = [...text.matchAll(/(?<![\w.-])(\d[\d,]*(?:\.\d+)?\s?[km]?)(?![\w.%])/gi)].map((m) => readNumber(m[1]));
  const period = /\b(every ?day|daily|nightly|every night|weekly|every week|monthly|every month)\b/i.exec(text)?.[1].toLowerCase();
  if (alone.length !== 1 || !alone[0] || !period || /\beach\b/i.test(text)) return null;
  return Math.round(alone[0] * (/week/.test(period) ? 52 / 12 : /month/.test(period) ? 1 : 30));
}

export function readSimply(description: string): Pick<Draft, "lines" | "guesses"> | null {
  const words = new Set(tokens(description));
  const found = findModel(words);
  // The version in a model's name ("6.3") must not be read as a count.
  const rest = (found?.parts ?? []).filter((p) => /\d/.test(p)).reduce((text, p) => text.replace(new RegExp(`(?<![\\w])[a-z]*-?${p.replace(".", "\\.")}(?![\\w])`, "i"), " "), description);
  const lower = description.toLowerCase();
  const job = TASK_WORDS.find(([, pattern]) => pattern.test(lower));
  const requestsPerMonth = findCount(rest);
  if (!found && !job && !requestsPerMonth) return null;

  const [task, , label] = job ?? (["chat", /./, ""] as const);
  const waits = /\b(nightly|overnight|every night)\b/.test(lower);
  const quality = /\b(best|strongest|frontier|most accurate)\b/.test(lower) ? "frontier" : /\b(cheap(est)?|lowest cost)\b/.test(lower) ? "cheapest" : null;
  const line: DraftLine = {
    ...blankLine("line-1"),
    ...TYPICAL_TOKENS[task],
    label,
    task,
    requestsPerMonth,
    quality: quality ?? "good",
    deferrablePercent: waits ? 100 : 0,
    ...(found && { modelId: found.model.id }),
  };
  const guesses: IntakeField[] = ["inputTokens", "outputTokens", "prefixPercent", "deferrablePercent"];
  if (!found?.sure) guesses.push("modelId");
  if (!job) guesses.push("task");
  if (!quality) guesses.push("quality");
  return { lines: [line], guesses: { [line.id]: guesses } };
}
