import { blankLine, type Draft, type DraftLine, type GuessedField, guessSize } from "../draft";
import { readNumber } from "../number";
import { getModel, MODELS } from "../pricing/models";
import { MAX_LINES, type Task } from "../workload";
import { tokens } from "./tokens";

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

/** Whether the text itself names this kind of work: "tags tickets" names tagging. */
export const namesTask = (text: string, task: Task) => TASK_WORDS.some(([t, words]) => t === task && words.test(text.toLowerCase()));

const A_MONTH: [RegExp, number][] = [
  [/^sec/, 2_592_000],
  [/^min/, 43_200],
  [/^h/, 720],
  [/^(d|n)/, 30],
  [/^w/, 52 / 12],
  [/^m/, 1],
  [/^y/, 1 / 12],
];
const PERIOD = "seconds?|secs?|minutes?|mins?|hours?|hourly|hrs?|days?|daily|nights?|nightly|weeks?|weekly|wks?|months?|monthly|mos?|years?|yearly|yrs?";
const PEOPLE = /(\d[\d,]*)\s+(?:\w+\s+)?(?:users|people|customers|clients|engineers|developers|devs|employees|agents|students|members|teams|companies)\b/i;
const EACH = /\b(each|apiece|per (?:user|person|customer|engineer|developer|employee|student|member|team))\b/i;
const SCALE: Record<string, number> = { thousand: 1e3, lakh: 1e5, lac: 1e5, million: 1e6, mn: 1e6, crore: 1e7, billion: 1e9 };

/** Writes "5 lakh", "2 million" and "a million" as plain digits. */
const inDigits = (text: string) =>
  text
    .replace(/\bhalf a million\b/gi, "500000")
    .replace(/(\d[\d,]*(?:\.\d+)?|\ban?|\bone)\s+(thousand|lakh|lac|million|mn|crore|billion)s?\b/gi, (_, n: string, unit: string) => String(Math.round((parseFloat(n.replace(/,/g, "")) || 1) * SCALE[unit.toLowerCase()])));

/** What to assume when someone names only the company or the family. Always marked as a guess. */
const FAMILIES: [RegExp, string][] = [
  [/^(claude|anthropic)$/, "claude-sonnet-5.6"],
  [/^(gemini|google|bard)$/, "gemini-4-neon"],
  [/^(mistral|mixtral)$/, "mistral-large-4"],
  [/^deepseek$/, "deepseek-v4.1-flash"],
  [/^(llama|groq|oss)$/, "groq-gpt-oss-120b"],
  [/^(gpt|openai|chatgpt)$/, "gpt-6.2-sol"],
];
const BRANDS = new Set(["gpt", "claude", "gemini", "mistral"]);
const COMMON = new Set([...BRANDS, "deepseek", "open", "large", "small", "pro", "mini", "flash", "lite", "meta", "oss"]);

function findModel(words: Set<string>) {
  const named = MODELS.map((model) => ({ model, parts: tokens(model.name) }));
  // Every word of the name in any order. The brand can be left out if a real word remains: "sonnet 5.6", but not "5.6".
  const full = named
    .filter(({ parts }) => {
      const missing = parts.filter((p) => !words.has(p));
      return !missing.length || (missing.every((p) => BRANDS.has(p)) && parts.some((p) => !BRANDS.has(p) && /[a-z]{3}/.test(p)));
    })
    .sort((a, b) => b.parts.length - a.parts.length)[0];
  if (full) return { model: full.model, parts: full.parts, sure: true };
  // One word that only that model uses, such as "opus". Then the company on its own.
  const partly = named.find(({ model, parts }) => model.status === "current" && parts.some((p) => /^[a-z]{3,}$/.test(p) && !COMMON.has(p) && words.has(p)));
  if (partly) return { ...partly, sure: false };
  const family = FAMILIES.find(([word]) => [...words].some((w) => word.test(w)));
  return family && { model: getModel(family[1]), parts: [] as string[], sure: false };
}

interface Count {
  monthly: number | null;
  /** The number and its period stood side by side, so nothing was assumed. */
  sure: boolean;
}

const NONE: Count = { monthly: null, sure: false };

/** "100 jobs per day" is 3,000 a month. "200 users who each send 10 a day" is 60,000. "60 runs each" with no headcount is unknown. */
function findCount(text: string): Count {
  const pattern = new RegExp(`(?<![\\w.-])(\\d[\\d,]*(?:\\.\\d+)?\\s?[km]?)\\b((?:\\s+(?!\\d)[\\w'-]+){0,4}?)\\s*(?:\\/|\\b(?:an?|per|every|each)\\s+)?\\s*\\b(${PERIOD})\\b`, "gi");
  const people = PEOPLE.exec(text);
  for (const match of text.matchAll(pattern)) {
    const [, number, between, period] = match;
    const n = readNumber(number);
    const times = A_MONTH.find(([word]) => word.test(period.toLowerCase()))?.[1];
    if (!n || !times) continue;
    const start = match.index;
    if (people && start < people.index + people[0].length) continue;
    const each = EACH.test(between) || (people && EACH.test(text.slice(people.index, start)));
    if (each && !people) return NONE;
    const heads = each && people ? (readNumber(people[1]) ?? 1) : 1;
    return { monthly: Math.max(1, Math.round(n * times * heads)), sure: !each };
  }
  // "Everyday, 100 jobs": the period is somewhere else in the text, so it only counts if there is one number to go with it.
  const alone = [...text.matchAll(/(?<![\w.-])(\d[\d,]*(?:\.\d+)?\s?[km]?)(?![\w.%])/gi)].map((m) => readNumber(m[1]));
  const period = /\b(every ?day|daily|nightly|every night|weekly|every week|monthly|every month)\b/i.exec(text)?.[1].toLowerCase();
  if (alone.length !== 1 || !alone[0] || !period || EACH.test(text)) return NONE;
  // "A nightly job that tags 200k tickets" doesn't say if that is each night or in all. The AI reads it as the month's total, so this does too.
  if (/\b(nightly|weekly|daily)\s+(?:\w+\s+)?(job|batch|run|task|script)\b/i.test(text)) return { monthly: Math.round(alone[0]), sure: false };
  return { monthly: Math.round(alone[0] * (/week/.test(period) ? 52 / 12 : /month/.test(period) ? 1 : 30)), sure: false };
}

/** "3,000 tokens in" and "400 tokens out", when someone knows them. */
const stated = (text: string, side: string) => {
  const m = new RegExp(`(\\d[\\d,]*k?)\\s*(?:tokens?\\s*)?(?:${side})\\b`, "i").exec(text);
  return m ? readNumber(m[1]) : null;
};

interface Read {
  line: DraftLine;
  /** False when this part of the text names no model at all. */
  named: boolean;
  guesses: GuessedField[];
}

function readJob(text: string, id: string): Read | null {
  const found = findModel(new Set(tokens(text)));
  const lower = text.toLowerCase();
  const input = stated(text, "in|input");
  const output = stated(text, "out|output");
  // Numbers that mean something else must not be read as a count: the version in a model's name, and tokens.
  const rest = (found?.parts ?? [])
    .filter((p) => /\d/.test(p))
    .reduce((t, p) => t.replace(new RegExp(`(?<![\\w])[a-z]*-?${p.replace(".", "\\.")}(?![\\w])`, "i"), " "), text)
    .replace(/\d[\d,]*k?\s*tokens?(\s*(in|out|input|output))?|\d[\d,]*k?\s+(in|out|input|output)\b/gi, " ");
  const job = TASK_WORDS.find(([, pattern]) => pattern.test(lower));
  const count = findCount(rest);
  if (!found && !job && !count.monthly) return null;

  const [task, , label] = job ?? (["chat", /./, ""] as const);
  const quality = /\b(best|strongest|frontier|most accurate)\b/.test(lower) ? "frontier" : /\b(cheap(est)?|lowest cost)\b/.test(lower) ? "cheapest" : null;
  const steps = stated(text, "steps?|calls?");
  const guesses: GuessedField[] = ["prefixPercent", "deferrablePercent"];
  if (!found?.sure) guesses.push("modelId");
  if (!job) guesses.push("task");
  if (!quality) guesses.push("quality");
  if (count.monthly && !count.sure) guesses.push("requestsPerMonth");
  const line: DraftLine = {
      ...blankLine(id),
      label,
      task,
      requestsPerMonth: count.monthly,
      quality: quality ?? "good",
      deferrablePercent: /\b(nightly|overnight|every night)\b/.test(lower) ? 100 : 0,
      ...(found && { modelId: found.model.id }),
  };
  // Sizes in the text win over the measured ones. Tokens given for an agent are taken as the whole task.
  const size = guessSize(line, guesses);
  if (input) size.line = { ...size.line, inputTokens: input, steps: 1, prefixPercent: 0, alreadyCaching: false };
  if (output) size.line.outputTokens = output;
  if (steps) size.line.steps = steps;
  const known = new Set<GuessedField>([...(input ? (["inputTokens", "steps", "alreadyCaching"] as const) : []), ...(output ? (["outputTokens"] as const) : []), ...(steps ? (["steps"] as const) : [])]);
  return { named: Boolean(found), line: size.line, guesses: size.guesses.filter((g) => !known.has(g)) };
}

export function readSimply(description: string): Pick<Draft, "lines" | "guesses"> | null {
  const text = inDigits(description);
  // More than one job: each part needs its own count. A part with no model runs on the one named before it.
  const parts = text.split(/[;\n]+|\.\s+|,?\s+(?:and|plus)\s+(?=(?:an?|another|also)\s)/i).filter((p) => p.trim());
  const split = parts.map((p, i) => readJob(p, `line-${i + 1}`)).filter((r): r is Read => Boolean(r?.line.requestsPerMonth));
  const whole = readJob(text, "line-1");
  if (!whole) return null;
  const jobs = split.length > 1 ? split.slice(0, MAX_LINES).map((r, i) => ({ ...r, line: { ...r.line, id: `line-${i + 1}` } })) : [whole];
  let model = whole.line.modelId;
  const lines = jobs.map(({ line, named }) => {
    if (jobs.length > 1 && !named) return { ...line, modelId: model };
    model = line.modelId;
    return line;
  });
  return { lines, guesses: Object.fromEntries(jobs.map((r) => [r.line.id, r.guesses])) };
}

/** Used when the text gives no count. It shows as a guess, so the person is asked about it. */
const COUNT_GUESS = 1_000;

/**
 * Turns any text at all into something to check, so nobody who types is turned away. The less the text says, the more
 * of the result is marked as a guess.
 */
export function readAnything(description: string): Pick<Draft, "lines" | "guesses"> {
  const { lines, guesses } = readSimply(description) ?? {
    lines: [blankLine("line-1")],
    guesses: { "line-1": ["modelId", "task", "quality", "inputTokens", "outputTokens", "prefixPercent", "deferrablePercent"] as GuessedField[] },
  };
  return {
    lines: lines.map((l) => ({ ...l, requestsPerMonth: l.requestsPerMonth ?? COUNT_GUESS })),
    guesses: Object.fromEntries(lines.map((l) => [l.id, l.requestsPerMonth === null ? [...guesses[l.id], "requestsPerMonth" as const] : guesses[l.id]])),
  };
}

export interface Glimpse {
  what: string | null;
  ai: string | null;
  often: string | null;
}

/** What can be made out so far, for showing while someone types. Null means the text hasn't said it yet. */
export function glimpse(description: string): Glimpse {
  const read = readSimply(description);
  if (!read) return { what: null, ai: null, often: null };
  const { lines, guesses } = read;
  const names = [...new Set(lines.map((l) => getModel(l.modelId).name))];
  const total = lines.reduce((sum, l) => sum + (l.requestsPerMonth ?? 0), 0);
  return {
    what: lines.length > 1 ? `${lines.length} jobs` : guesses[lines[0].id].includes("task") ? null : lines[0].label,
    ai: !findModel(new Set(tokens(description))) ? null : names.length > 1 ? `${names.length} AIs` : names[0],
    often: total ? `${total.toLocaleString("en-US")} a month` : null,
  };
}
