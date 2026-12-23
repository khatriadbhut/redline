# Decisions

Every choice made while building, in order. "Who" is Claude (the coding agent), Adbhut, or agy (a second model used as a reviewer), with my verdict on agy's points.

| # | Date | Decision | Who | Why |
|---|---|---|---|---|
| 1 | 2026-12-23 | Work in its own repo, `~/repos/redline`, not inside the interview repo | Claude | The brief wants a public repo with required files at its root |
| 2 | 2026-12-23 | Read every price off the provider's own page today, none from memory | Claude | Prices and model names have changed a lot this year; the brief spot-checks them |
| 3 | 2026-12-23 | Seven providers: OpenAI, Anthropic, Google, Mistral, DeepSeek, Together, Groq | Claude | The brief asks for six including one open-weight host. Groq now sells only two open chat models self-serve, so Together covers flagship, mid and small |
| 4 | 2026-12-23 | DeepSeek has two models listed, not three | Claude | Its price page sells two |
| 5 | 2026-12-23 | Mistral 5 Flash and Nano left out | Claude | Public preview, and Mistral publishes no price for them |
| 6 | 2026-12-23 | Mistral Large 4 at $0.70 / $2.10 | Claude | Mistral's FAQ says $0.50 / $1.50 for "Mistral Large", the Large 4 model card says $0.70 / $2.10. The model card is specific |
| 7 | 2026-12-23 | Gemini 4 cache writes priced at 1.25x now | Claude | The rate starts on 12 Jan 2027, so nearly all of an annual saving falls under it |
| 8 | 2026-12-23 | No batch saving for Together | Claude | Its 50% discount lists only audio models |
| 9 | 2026-12-23 | DeepSeek's "batch" lever is off-peak hours; live traffic pays a blend of peak and off-peak | Claude | It has no batch API, and off-peak costs half of peak |
| 10 | 2026-12-23 | GPT-4o, GPT-4.1 and other older models can be a starting point but are never recommended | Claude | People still run them; GPT-4o shuts down on 14 Jan 2027 |
| 11 | 2026-12-23 | Quality tiers are computed in code from benchmark scores and thresholds | Claude | A reader can disagree with a threshold, but can't be told "model X is better" |
| 12 | 2026-12-23 | Scores taken at medium effort, or the lowest effort published | Claude | Quoting max-effort scores next to everyday token counts would flatter small models |
| 13 | 2026-12-23 | "Frontier" also needs an Intelligence Index of 47 | Claude | Otherwise DeepSeek V4.1 Flash counts as frontier for chat on one benchmark |
| 14 | 2026-12-23 | Lever order: model, routing, batch, caching | Claude | The first two decide whose prices apply. Batch is a published discount; caching depends on a hit-rate estimate, so it only gets what is left |
| 15 | 2026-12-23 | A request that can wait gets batch or caching, whichever is cheaper, never both | Claude | Some providers stack them and some don't (Groq says no); batch cache hits aren't guaranteed |
| 16 | 2026-12-23 | Cache hit rate worked out from traffic and cache lifetime | Claude | A flat "90% hit rate" is wrong for a job that runs 50 times a month |
| 17 | 2026-12-23 | Added "already caching" and "already batching" to each line | Claude | Not in the brief's field list, but without them the tool would claim savings people already have |
| 18 | 2026-12-23 | Switch models only for at least 10% and $10 a month | Claude | A migration costs engineering time |
| 19 | 2026-12-23 | Tokens x1.3 when moving to Claude 4.7 or later | Claude | Anthropic documents about 30% more tokens for the same text |
| 20 | 2026-12-23 | 1,500 extra output tokens per request when leaving a model that doesn't think | Claude | The first version ignored this and overstated the saving on GPT-4o tagging. Figure derived from Artificial Analysis cost data |
| 21 | 2026-12-23 | Routing below frontier is shown but not counted on "must stay frontier" lines | Claude | It breaks what the user asked for |
| 22 | 2026-12-23 | Easy share starts from RouteLLM's harder result (46%) and goes down from there | Claude | The 86% result is on easy chat questions |
