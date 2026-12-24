import type { LineResult } from "./engine/types";
import { getModel } from "./pricing/models";
import { PROVIDERS } from "./pricing/providers";
import { REQUIRED_TIER, TASK_RULES, taskScore, UNCHECKED_TASKS } from "./tiers";

const ORDINALS = ["third", "quarter", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];

/** "a sixth of the price", "80 times cheaper", "35% cheaper": the plainest true way to say it. */
export function cheaperBy(was: number, now: number): string {
  if (was <= 0 || now <= 0 || now >= was) return "the same price";
  const times = Math.round(was / now);
  if (times > 10) return `${times.toLocaleString("en-US")} times cheaper`;
  if (times >= 3) return `a ${ORDINALS[times - 3]} of the price`;
  if (was / now >= 1.9) return "half the price";
  return `${Math.max(1, Math.floor((1 - now / was) * 100))}% cheaper`;
}

/** How much of the bill isn't needed, to the nearest percent. Never 100 while there is still something to pay. */
export function overkillPercent(was: number, now: number): number {
  return was > 0 ? Math.min(now > 0 ? 99 : 100, Math.max(0, Math.round((1 - now / was) * 100))) : 0;
}

/** The change in a few words. The engine's own sentence, with the detail, sits behind a tap. */
export function shortAdvice(row: LineResult): string {
  const now = getModel(row.line.modelId).name;
  const next = getModel(row.recommendedModelId).name;
  if (row.savings <= 0) return `Leave it on ${now}`;
  if (next !== now) return `Use ${next} instead of ${now}`;
  return row.routing ? `Keep ${now}, and send the easy ones to ${getModel(row.routing.modelId).name}` : `Keep ${now}, and use its discounts`;
}

export interface ComparisonRow {
  label: string;
  hint: string;
  now: string;
  next: string;
}

/** Scores between 0 and 1 are shown out of 100, because "0.35" means nothing to most people. */
const shown = (score: number) => (score > 1 ? Math.round(score).toLocaleString("en-US") : String(Math.round(score * 100)));

/** What stays the same when the model changes. Empty when the advice is to keep the model. */
export function comparison(row: LineResult): ComparisonRow[] {
  const now = getModel(row.line.modelId);
  const next = getModel(row.recommendedModelId);
  if (now.id === next.id) return [];

  const rows: ComparisonRow[] = [];
  const rule = TASK_RULES[row.line.task];
  const enough = { 3: rule.frontier, 2: rule.strong, 1: rule.basic }[REQUIRED_TIER[row.line.quality]];
  const nextScore = taskScore(next, row.line.task);
  const nowScore = taskScore(now, row.line.task);
  // Two models are placed by hand from another test, so their score here would only mislead.
  if (nextScore !== null && nextScore >= enough) {
    rows.push({ label: "Test score", hint: `${shown(enough)} is enough for this job`, now: nowScore === null ? "Not tested" : shown(nowScore), next: shown(nextScore) });
  }
  const admits = [now, next].map((m) => m.benchmarks?.nonHallucination ?? null);
  if (UNCHECKED_TASKS.has(row.line.task) && admits[1] !== null) {
    rows.push({ label: "Says “I don’t know”", hint: "instead of making things up", now: admits[0] === null ? "Not tested" : `${shown(admits[0])}%`, next: `${shown(admits[1])}%` });
  }
  const same = now.provider === next.provider;
  rows.push({ label: "Company", hint: same ? "a small change in your code" : "you’d need a new account", now: PROVIDERS[now.provider].name, next: PROVIDERS[next.provider].name });
  return rows;
}
