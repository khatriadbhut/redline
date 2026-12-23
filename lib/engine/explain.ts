import { money, percent } from "../format";
import { getModel } from "../pricing/models";
import { PROVIDERS } from "../pricing/providers";
import { TIER_LABELS } from "../tiers";
import { TASK_PHRASES } from "../workload";
import { startsThinking, THINKING_ALLOWANCE } from "./cost";
import type { LineResult } from "./types";

function list(parts: string[]): string {
  return parts.length < 2 ? (parts[0] ?? "") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

/** The one sentence shown beside each line of the bill. */
export function explainLine(r: LineResult): string {
  const current = getModel(r.line.modelId);
  const next = getModel(r.recommendedModelId);
  const provider = PROVIDERS[next.provider];
  const steps: string[] = [];

  if (next.id !== current.id) {
    const bar = r.recommendedTier ? TIER_LABELS[r.recommendedTier].toLowerCase() : "quality";
    steps.push(`move to ${next.name}, which meets our ${bar} bar for ${TASK_PHRASES[r.line.task]}`);
  } else {
    steps.push(`keep ${current.name}`);
  }
  if (r.routing) steps.push(`send the easiest ${percent(r.routing.share)} of requests to ${getModel(r.routing.modelId).name}`);
  if (r.usesBatch && provider.deferred) {
    const what = r.line.deferrablePercent === 100 ? "it" : `the ${r.line.deferrablePercent}% that can wait`;
    steps.push(`run ${what} ${provider.deferred.kind === "batch" ? "through" : "in"} ${provider.name}'s ${provider.deferred.label}`);
  }
  if (r.usesCaching) steps.push(`cache the ${r.line.prefixPercent}% of input that repeats`);

  if (steps.length === 1 && next.id === current.id) {
    return `Leave this one alone: nothing we price does the same job for at least 10% less.`;
  }
  const sentence = steps.length > 1 && next.id !== current.id ? `${steps[0]}, then ${list(steps.slice(1))}` : list(steps);
  return `${sentence[0].toUpperCase()}${sentence.slice(1)}.`;
}

/** Things worth knowing that don't change the numbers. */
export function lineNotes(r: LineResult, { cacheable }: { cacheable: boolean }): string[] {
  const current = getModel(r.line.modelId);
  const next = getModel(r.recommendedModelId);
  const provider = PROVIDERS[next.provider];
  const notes: string[] = [];

  if (current.retiresOn) {
    const date = new Date(`${current.retiresOn}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    notes.push(`${PROVIDERS[current.provider].name} shuts ${current.name} down on ${date}, so this line has to move anyway.`);
  }
  if (r.line.quality === "frontier" && r.currentTier !== 3 && current.status === "current") {
    notes.push(`${current.name} isn't in our frontier tier for this task. We don't suggest paying more, but check that it does what you need.`);
  }
  if (r.optionalRouting) {
    notes.push(
      `If easy requests don't need a frontier model, sending ${percent(r.optionalRouting.share)} of them to ${getModel(r.optionalRouting.modelId).name} would save another ${money(r.optionalRouting.savings)} a month. We left it out because you asked for frontier.`,
    );
  }
  if (r.line.prefixPercent > 0 && !cacheable) {
    notes.push(`The repeated part of your prompt is shorter than the ${next.minCacheTokens.toLocaleString("en-US")} tokens ${next.name} needs before it caches anything.`);
  }
  if (r.line.deferrablePercent > 0 && !provider.deferred && provider.deferredNote) notes.push(provider.deferredNote);
  if (next.denseTokenizer && !current.denseTokenizer) {
    notes.push(`Newer Claude models count about 30% more tokens for the same text. That is already in this price.`);
  }
  if (startsThinking(current, next)) {
    notes.push(`${current.name} answers without thinking and ${next.name} thinks first, so we added ${THINKING_ALLOWANCE.toLocaleString("en-US")} output tokens to every request.`);
  }
  if (next.priceNote && next.id !== current.id) notes.push(next.priceNote);
  return notes;
}
