# Build log

The brief arrived on 18 December. I had other interviews and commitments until the 23rd, and I judged that the build would fit in two days with the way I work. It did. The customer conversations didn't fully: I had two of the three, and took no notes. That part is on me. The entries for days 1 to 4 were written on 24 December.

## How it fits in two days

I don't start an app from an empty folder. I have a workflow I reuse, and most of the speed comes from work done before this brief existed.

- **A design library.** 925 saved references, each with its source and what it is, plus notes on which direction each one led to. I search that before drawing anything.
- **Written design rules.** One idea per section, one bold move per page, plain words, and a list of the habits that make a page look machine-made. The coding agent works to them, and I send back what breaks them. Two full designs were thrown away here before the third stayed.
- **One agent builds, another one doubts it.** Claude Code writes the code. agy, running Gemini, reviews the plan, the code and the screens, writes eval cases and attacks the API. Neither gets the last word: agy's claims were checked against the source, and the wrong ones were rejected.
- **Research first, saved for next time.** Prices, benchmarks and competitors were read from their own pages and kept with links.
- **Every decision written down.** [decisions.md](decisions.md) has more than 100, with who made each one and why, so nothing gets argued twice.
- **Checks that run themselves.** 170 tests, evals for the AI intake, and a real browser that clicks through the pages at several screen sizes. Risky changes go to a separate preview before the live site.

## Day 1 — 2026-12-19
**Hours worked:** 0
**Shipped today:** Nothing. Other interviews and commitments.
**Learned:** Nothing on this project.
**Stuck on:** Nothing. Not started.
**Tomorrow:** Other commitments.

## Day 2 — 2026-12-20
**Hours worked:** 0
**Shipped today:** Nothing. Other interviews and commitments.
**Learned:** Nothing on this project.
**Stuck on:** Nothing. Not started.
**Tomorrow:** Other commitments.

## Day 3 — 2026-12-21
**Hours worked:** 0
**Shipped today:** Nothing. Other interviews and commitments.
**Learned:** Nothing on this project.
**Stuck on:** Nothing. Not started.
**Tomorrow:** Other commitments.

## Day 4 — 2026-12-22
**Hours worked:** 0
**Shipped today:** Nothing. Other interviews and commitments.
**Learned:** Nothing on this project.
**Stuck on:** Nothing. Not started.
**Tomorrow:** Start building.

## Day 5 — 2026-12-23
**Hours worked:** 0.5
**Shipped today:** Prices for 32 models from seven providers, read from their own pages. The cost engine with its tests. The plain-English intake with schema checks, rate limits and a daily spend cap. The first version of the landing page and the bill. Built with Claude Code; agy reviewed the plan and wrote 20 eval cases.
**Learned:** Small models now cost about 1/80 of flagships, so changing model is most of the saving, and routing adds little after it. Together's 50% batch discount covers only audio models. DeepSeek has no batch API but halves its price off-peak. GPT-4o shuts down on 14 January 2027.
**Stuck on:** The first engine made leaving GPT-4o look too cheap, because newer models bill thinking tokens and GPT-4o has none. Fixed by adding 1,500 output tokens per request, a figure worked out from published benchmark costs.
**Tomorrow:** Finish the design, get agy to attack the app, deploy, and write the documents.

Assumptions made: DeepSeek sells two models, so it has two here and not three. Gemini 4 cache writes use the price that starts on 12 January 2027. "Must stay frontier" means every request, so routing isn't counted there.

## Day 6 — 2026-12-24
**Hours worked:** 5
**Shipped today:** A second design, which was then thrown away, and a third that stayed: the new name Overkill, a Meterline logo, and pages built around a dial of the month. Public reports with preview images. A question page and a check page where the dial fills in as you type and shows guesses in orange. Agents priced by the whole task, about 20 steps, instead of as one call. The live site at overkill-llm.netlify.app, with its database and working AI intake. CI. A demo video. The documents.
**Learned:** The first design was crowded: 197 words on the first screen, where Mercury and Stripe Billing have about 40. I sent it back. The second had one message but looked generic, so I sent that back too. What worked was settling the logo first and approving pictures before any code. Five LLM cost calculators were posted to Hacker News in the past month and got one point each, so the launch plan can't be "post it". The tool also shrinks the bill Meterline would earn from, so leads should be ranked by what is left, not by what was saved.
**Stuck on:** Two things that only broke on the live site. Next.js had packed my local settings into the build, so it looked for a database on its own machine. Then Gemini refused every request because of number limits our schema library adds. The evals had passed 391 of 391 on a different model and said nothing about it. Testing on the live site also showed that words I had typed, "gpt astra 6.3", came back marked as a guess, because the check only accepted the model name in its official order. The last bug was one I found by clicking: the "Check my bill" button at the end did nothing on a wide screen, because the empty space around the giant letters covered it. The page checks had only confirmed the button was there. They click it now.
**Tomorrow:** The third customer conversation, with someone who runs a company's AI bill. I spoke to two people, both students I know, and that is the biggest gap in this submission.
