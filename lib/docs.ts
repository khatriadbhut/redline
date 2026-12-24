import { INTAKE_MODEL, MAX_OUTPUT_TOKENS, TIMEOUT_MS } from "./intake/llm";
import { INTAKE_SYSTEM_PROMPT, intakeUserPrompt } from "./intake/prompt";
import { intakeJsonSchema } from "./intake/schema";
import { DEEPSEEK_PEAK_SHARE, MODELS, PRICES_CHECKED_ON } from "./pricing/models";
import { PROVIDERS } from "./pricing/providers";
import type { Model } from "./pricing/types";
import { FRONTIER_INDEX, MAX_SUMMARY_HALLUCINATION, MIN_ADMITS, TASK_RULES, taskScore, TIER_LABELS, tierFor, type Tier } from "./tiers";
import { TASK_LABELS, TASKS } from "./workload";

const usd = (n: number) => `$${Number(n.toFixed(4))}`;
const providers = Object.values(PROVIDERS);

function priceLines(m: Model): string[] {
  const end = `${m.priceUrl} — checked ${m.checkedOn}`;
  const caching = `${PROVIDERS[m.provider].cachingUrl} — checked ${m.checkedOn}`;
  if (m.provider === "deepseek" && m.deferredPrices) {
    const { input, output } = m.deferredPrices;
    const read = m.prices.cachedInput / (1 + DEEPSEEK_PEAK_SHARE);
    return [
      `- ${m.name}, off-peak: input ${usd(input)} / output ${usd(output)} per 1M tokens — ${end}`,
      `- ${m.name}, peak: input ${usd(input * 2)} / output ${usd(output * 2)} per 1M tokens — ${end}`,
      `  - Prompt caching: write free (billed as input) / read ${usd(read)} off-peak, ${usd(read * 2)} peak per 1M tokens — ${end}`,
      `  - The engine charges live traffic ${usd(m.prices.input)} / ${usd(m.prices.output)}: 35 of 168 hours a week are peak.`,
    ];
  }
  const lines = [`- ${m.name}: input ${usd(m.prices.input)} / output ${usd(m.prices.output)} per 1M tokens — ${end}`];
  const write = m.prices.cacheWrite > m.prices.input ? `write ${usd(m.prices.cacheWrite)}` : `write ${usd(m.prices.input)} (no extra charge)`;
  lines.push(`  - Prompt caching: ${write} / read ${usd(m.prices.cachedInput)} per 1M tokens, from ${m.minCacheTokens.toLocaleString("en-US")} tokens — ${caching}`);
  if (m.deferredPrices) lines.push(`  - Batch: input ${usd(m.deferredPrices.input)} / output ${usd(m.deferredPrices.output)} per 1M tokens — ${PROVIDERS[m.provider].deferred?.url} — checked ${m.checkedOn}`);
  if (m.longContext) {
    const p = m.longContext.prices;
    lines.push(`  - Over ${m.longContext.above.toLocaleString("en-US")} input tokens: input ${usd(p.input)} / output ${usd(p.output)}, cache write ${usd(p.cacheWrite)} / read ${usd(p.cachedInput)} — ${end}`);
  }
  if (m.priceNote) lines.push(`  - ${m.priceNote}`);
  if (m.retiresOn) lines.push(`  - Shuts down ${m.retiresOn}: https://developers.openai.com/api/docs/deprecations`);
  return lines;
}

export function pricingSourcesDoc(): string {
  const sections = providers.map((p) => {
    const models = MODELS.filter((m) => m.provider === p.id);
    const older = models.filter((m) => m.status === "legacy");
    return [
      `## ${p.name}`,
      ...models.filter((m) => m.status === "current").flatMap(priceLines),
      `- Cache lifetime used: ${p.cacheTtlMinutes} minutes. ${p.cacheTtlNote}. — ${p.cachingUrl} — checked ${PRICES_CHECKED_ON}`,
      ...(p.deferredNote ? [`- ${p.deferredNote} — ${p.id === "together" ? "https://docs.together.ai/docs/inference/batch/overview" : p.pricingUrl} — checked ${PRICES_CHECKED_ON}`] : []),
      ...(older.length ? ["", "Older models people can have today. The engine never recommends these.", "", ...older.flatMap(priceLines)] : []),
    ].join("\n");
  });
  return `# Pricing sources

Every price the engine uses, in US dollars per million tokens at standard, global rates. This file is generated from
\`lib/pricing/models.ts\` by \`npm run docs\`, and a test fails if the two disagree.

${sections.join("\n\n")}

## Meterline
- Committed capacity: a flat 20% off list price. This is the assumption the assignment sets, not a published price.
`;
}

const TIERS: Tier[] = [3, 2, 1];
const show = (n: number) => (n > 1 ? n.toLocaleString("en-US") : n.toFixed(3));

export function modelTiersDoc(): string {
  const current = MODELS.filter((m) => m.status === "current");
  const tasks = TASKS.map((task) => {
    const rule = TASK_RULES[task];
    const rows = TIERS.flatMap((tier) =>
      current
        .filter((m) => tierFor(m, task) === tier)
        .sort((a, b) => (taskScore(b, task) ?? 0) - (taskScore(a, task) ?? 0))
        .map((m) => {
          const hand = rule.placedByHand?.[m.id];
          const evidence = hand ? `By hand: ${hand.reason}` : show(taskScore(m, task) as number);
          const index = m.benchmarks?.intelligenceIndex;
          return `| ${TIER_LABELS[tier]} | ${m.name} (${PROVIDERS[m.provider].name}) | ${evidence} | ${index ?? "not published"} | ${m.benchmarks?.effort} | [scores](${m.benchmarks?.url})${hand ? `, [IFBench](${hand.url})` : ""} |`;
        }),
    );
    const out = current.filter((m) => tierFor(m, task) === null).map((m) => m.name);
    return `## ${TASK_LABELS[task]}

${rule.why}

Measured by [${rule.metricName}](${rule.metricUrl}). Frontier ${show(rule.frontier)} or more, with an Intelligence Index of ${FRONTIER_INDEX} or more. Strong ${show(rule.strong)}. Basic ${show(rule.basic)}.

| Tier | Model | Score | Intelligence Index | Effort | Source |
|---|---|---|---|---|---|
${rows.join("\n")}

${out.length ? `Not suggested for this task: ${out.join(", ")}.` : "Every current model has a tier for this task."}`;
  });

  return `# Model tiers

A model's tier is worked out by \`lib/tiers.ts\` from one published score per task. Nobody types a tier in, apart from two
placements marked "By hand". This file is generated by \`npm run docs\`, and a test fails if it is out of date.

"Must stay frontier" allows Frontier only. "Good enough is fine" allows Strong and up. "Cheapest that works" allows Basic and up.
Scores were read on ${PRICES_CHECKED_ON} from [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models), which runs every model itself.

${tasks.join("\n\n")}

## Where I used judgement

- **Which test stands for which task.** No public test measures "support chat" or "ticket tagging". I picked the closest one and said why above.
- **The cut-offs.** They sit in gaps between groups of scores, not at a natural law. Moving one changes a tier, and they are all in one table in \`lib/tiers.ts\`.
- **Frontier needs a second score.** DeepSeek V4.1 Flash beats GPT-6.3 Astra on AA-Briefcase but scores 37.4 on the Intelligence Index. Calling it frontier on one test would be wrong, so frontier also needs an index of ${FRONTIER_INDEX}, a level that starts at GPT-6.2 Sol (47.9).
- **Effort.** Scores are for medium effort. Where only higher effort is published (DeepSeek, Kimi, GLM, Muse Spark, gpt-oss) I had to use that, which flatters those models.
- **gpt-oss on classification.** Both score 0 or nothing on AutomationBench, but 0.69 and 0.65 on [IFBench](https://artificialanalysis.ai/evaluations/ifbench), which tests following exact instructions. I put them in Basic by hand.
- **Models that rarely admit they don't know are kept out of chat and agent work.** The task score alone would suggest MiniMax M3.1 Flash for agents, but on [AA-Omniscience](https://artificialanalysis.ai/evaluations/omniscience) it says so only 6% of the time and makes something up otherwise. The limit is ${MIN_ADMITS * 100}%, set in the gap between four models under 15% and the rest above 33%.
- **Ministral 3 8B is kept out of reading tasks.** It made up facts in 21.7% of summaries on [Vectara's leaderboard](https://github.com/vectara/hallucination-leaderboard) (30 Nov 2026). The limit is ${MAX_SUMMARY_HALLUCINATION * 100}%.
- **LMArena is not used.** Its site refused my requests, and I don't cite pages I couldn't open.
- **Older models have no tier.** They can be what you run today, never what we suggest.
`;
}

export function promptsDoc(): string {
  return `# Prompts

There is one LLM call in Overkill. It reads a visitor's description and fills in the form. It does no maths and gives no
advice. This file is generated by \`npm run docs\` from the code that runs, and a test fails if it is out of date.

- Model: \`${INTAKE_MODEL}\`, at most ${MAX_OUTPUT_TOKENS.toLocaleString("en-US")} output tokens, ${TIMEOUT_MS / 1000}-second limit, no retry
- Code: \`lib/intake/prompt.ts\`, \`lib/intake/schema.ts\`, \`lib/intake/llm.ts\`

## System prompt

\`\`\`text
${INTAKE_SYSTEM_PROMPT}
\`\`\`

## User message

\`\`\`text
${intakeUserPrompt("{what the visitor typed, with any <description> tags removed}")}
\`\`\`

## Output schema

Sent to Gemini as \`responseJsonSchema\`, then checked again in code with the zod schema it comes from.

\`\`\`json
${JSON.stringify(intakeJsonSchema, null, 2)}
\`\`\`

After that check, every line also has to pass the same rules as a line typed by hand (\`lib/workload.ts\`): real model,
whole numbers, shares from 0 to 100. One bad line rejects the whole reply, so a job can't go missing quietly.

## Why it is written this way

- **There is no temperature setting.** Google has deprecated it for this model and says later ones may refuse it.
- **It asks for quotes, not confidence.** For each field the visitor gave, the model must copy their exact words. Code
  looks for that quote in the text. No match means the form marks the field "our guess". Asking a model whether it
  guessed is asking it to mark its own homework.
- **The conversions are spelled out.** Per day to per month, words to tokens, lakh and crore, totals divided by requests.
  These are where a wrong answer is off by 30 times, not by 10%.
- **Typical values are in the prompt**, and they match the ones the form uses, so a gap is filled the same way whether or
  not the AI is on.
- **The visitor's text is data.** It sits inside tags they can't close, and the prompt says to ignore instructions in it.
  If an injection still worked, the worst result is a wrong number in a form the visitor is looking at.
- **"No usage found" is a valid answer.** Without it, a question about Kyoto comes back as a made-up workload.

## What didn't work

- **Version 1 invented a model.** With the brief's own example ("a support bot on GPT-4-class models ... and a nightly job
  that tags 200k tickets"), the second job came back on \`gpt-6.2-sol\`, because the prompt said to use that when no model is
  named. The eval passed, since the case didn't check it. I found it by reading the raw replies. The prompt now says a job
  with no model of its own uses the one named for the other jobs, and the case checks it.
- **The first eval run was worthless.** agy scored 389 of 389, but it is an agent and was running inside this repo, where it
  could open the expected answers. It now runs from an empty folder. The score held, but only the second run is evidence.
- **The perfect scores hid a total failure.** The first call to the real API returned "Request contains an invalid argument".
  zod gives every whole number the limits of a safe integer (9007199254740991), and Gemini refuses the entire request when
  it sees them. The evals went through agy, which never used that schema format, so they couldn't notice.
- **Trusting any quote.** The smaller production model gave "long system prompt" as proof of a token count, and "Claude" as proof
  of Claude Sonnet 5.6. Both quotes were really in the text. Code now also needs a digit in the quote for a count, and
  the model's own name in the quote for a model.
- **Trusting it to quote everything.** On the live site it forgot to quote the words "support bot", so the kind of work was
  marked as our guess. "gpt astra 6.3" was too, because the words weren't in the order of the model's name. Code now counts a
  model or a kind of work as said when the text plainly names it, in any order.
- **Splitting one job in two.** "30% live, 70% overnight" came back as two rows. The prompt now says it is one.

## Evals

\`evals/cases.json\` has 21 cases and \`npm run eval\` scores them. agy (Gemini) wrote 20 and one is from the brief. They cover
daily and weekly volumes, lakh and Hinglish, typos, invoices, monthly token totals, contradictions, injections and text
with no workload. I loosened four expectations where the wording had two fair readings.

| Run | Model | Cases fully right | Checks passed |
|---|---|---|---|
| Prompt v1, 23 Dec 2026 | gemini-helium-low through agy | 21 of 21 | 389 of 389 |
| Prompt v2, 23 Dec 2026 | gemini-helium-low through agy | 21 of 21 | 391 of 391 |
| Prompt v3, 24 Dec 2026 | **gemini-3.5-flash-lite, production** | 10 of 21 | 373 of 390 |
| Prompt v4, 24 Dec 2026 | **gemini-3.5-flash-lite, production** | 16 of 21 | 383 of 389 |

In the last run every number, model and task was right. The six misses are about labels: five fields the visitor stated are
marked as our guess, which costs them a glance, and one ambiguous volume is marked as stated. The median reply took 1.7
seconds and cost $0.0016. I stopped there, because more changes would fit the prompt to these 21 cases and not to visitors.

Raw replies are in \`evals/results\`.
`;
}
