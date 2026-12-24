# Tests

```bash
npm ci
npm test                 # everything that needs no database
```

Seven tests need a real Postgres, because they check that the SQL holds up when requests arrive together. They are skipped
without one. CI runs them.

```bash
createdb overkill_test
DATABASE_URL=postgres://localhost:5432/overkill_test npm run db:migrate
TEST_DATABASE_URL=postgres://localhost:5432/overkill_test npm test
```

One file: `npx vitest run tests/engine/optimise.test.ts`

| File | What it covers |
|---|---|
| `tests/engine/cost.test.ts` (10) | Monthly cost from published prices; batch on the waiting share only; no batch for Together; DeepSeek off-peak; long-prompt prices; the Claude tokenizer; thinking tokens; cache hit rate, minimum length and never costing more than no cache |
| `tests/engine/optimise.test.ts` (14) | **Levers aren't double-counted** (4 tests: they add up for every model, task and quality; caching is valued on the new model; the total is below the levers added separately; no credit for what the user already does). No bill gets bigger. Only models that meet the quality asked for. Routing kept out of "must stay frontier". Misrouted requests paid twice. Context limits. Three options. Honest "already efficient" verdict. Meterline's 20% kept apart |
| `tests/intake/schema.test.ts` (25) | **Checking LLM output**: good replies; made-up quotes; vague quotes for counts and models; a model or kind of work the text names but the reply forgot to quote; no limits Gemini refuses; not JSON; cut-off JSON; wrong shape; unknown model; zero requests; share over 100%; number as text; unknown task; one bad line among good ones; no workload; tag escape |
| `tests/intake/llm.test.ts` (4) | Cost of a call including thinking tokens; timeout; refusal; the most one call can reserve |
| `tests/intake/scorer.test.ts` (3) | The eval scorer fails wrong answers |
| `tests/intake/simple.test.ts` (34) | The reader with no AI: model names in any order, lakh and million, headcounts, two jobs in one text, guesses marked, version numbers never taken for counts, any text at all leads to something to check, and what the dial shows while someone types |
| `tests/tiers.test.ts` (4) | Models that make things up are never suggested for chat or agents, and the line sits in a real gap |
| `tests/draft.test.ts` (12) | Form state survives a reload; damaged saves are ignored; edits clear guesses; task changes refresh guessed tokens; missing requests are pointed out; line ids stay unique |
| `tests/number.test.ts` (12) | Reads 40,000, 1,00,000, 40k and 1.2M; refuses the rest |
| `tests/server/database.test.ts` (7, needs Postgres) | Parallel calls can't pass the daily cap; unused budget is returned; no cap above $5; empty cap setting; null characters; rate limit per address with no address stored; email and company never in the public report, and one email per lead |
| `tests/words.test.ts` (13) | The plain words: "a sixth of the price", the headline percent, scores shown out of 100, and a suggested model that always clears the bar shown |
| `tests/month.test.ts` (3) | What the landing dial says on any day of the month, and that it ends on the figures in the example |
| `tests/landing.test.ts` (5) | The two replies really cost 51 times apart, and in the price chart the black bar is the cheapest AI that passes and matches the bill |
| `tests/sizes.test.ts` (9) | Agents pay for every step, checked against a sum done by hand; a guessed size gives a range that contains the answer; a known size gives none; every guess has a source or says it has none |
| `tests/recap.test.ts` (5) | What the check page says it understood: what was said, what was guessed, and several jobs summed up |
| `tests/catalogue.test.ts` (3) | Six or more providers, sources, dates, sane prices |
| `tests/alerts.test.ts` (3) | Price alerts stay quiet unless a real saving appears |
| `tests/docs.test.ts` (3) | PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md match the code |

The intake prompt has its own evals: `npm run eval`. See PROMPTS.md.
