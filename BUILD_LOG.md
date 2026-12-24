# Build log

## Day 1 — 2026-12-23
**Hours worked:** 0.5
**Shipped today:** Prices for 32 models from seven providers, read from their own pages. The cost engine with its tests. The plain-English intake with schema checks, rate limits and a daily spend cap. The first version of the landing page and the bill. Built with Claude Code; agy reviewed the plan and wrote 20 eval cases.
**Learned:** Small models now cost about 1/80 of flagships, so changing model is most of the saving, and routing adds little after it. Together's 50% batch discount covers only audio models. DeepSeek has no batch API but halves its price off-peak. GPT-4o shuts down on 14 January 2027.
**Stuck on:** The first engine made leaving GPT-4o look too cheap, because newer models bill thinking tokens and GPT-4o has none. Fixed by adding 1,500 output tokens per request, a figure worked out from published benchmark costs.
**Tomorrow:** Finish the design, get agy to attack the app, deploy, and write the documents.

Assumptions made: DeepSeek sells two models, so it has two here and not three. Gemini 4 cache writes use the price that starts on 12 January 2027. "Must stay frontier" means every request, so routing isn't counted there.

## Day 2 — 2026-12-24
**Hours worked:** 1
**Shipped today:** A second design, which was then thrown away, and a third that stayed: the new name Overkill, a Meterline logo, and pages built around a dial of the month. Public reports with preview images. A question page and a check page where the dial fills in as you type and shows guesses in orange. Agents priced by the whole task, about 20 steps, instead of as one call. The live site at overkill-llm.netlify.app, with its database and working AI intake. CI. A demo video. The documents, except the customer conversations and my own words in the retro.
**Learned:** The first design was crowded: 197 words on the first screen, where Mercury and Stripe Billing have about 40. I sent it back. The second had one message but looked generic, so I sent that back too. What worked was settling the logo first and approving pictures before any code. Five LLM cost calculators were posted to Hacker News in the past month and got one point each, so the launch plan can't be "post it". The tool also shrinks the bill Meterline would earn from, so leads should be ranked by what is left, not by what was saved.
**Stuck on:** Two things that only broke on the live site. Next.js had packed my local settings into the build, so it looked for a database on its own machine. Then Gemini refused every request because of number limits our schema library adds. The evals had passed 391 of 391 on a different model and said nothing about it. Testing on the live site also showed that words I had typed, "gpt astra 6.3", came back marked as a guess, because the check only accepted the model name in its official order.
**Tomorrow:** Three real customer conversations, and whatever they change.
