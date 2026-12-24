# How big is one AI job?

Most people don't know how many tokens their work uses, so Overkill has to fill it in. This is where those numbers come from.
Checked on 24 December 2026. Figures marked "own sum" were calculated from the raw records, not copied from a summary.

## The mistake this fixed

The first version gave an agent 8,000 tokens for a whole task. That is the size of **one step**. An agent reads its work again at every
step, so a bot that fills in forms was priced at a small part of its real cost.

## What has been measured

| Kind of work | Measured | Records | Source |
|---|---|---|---|
| Chat | 3,500 tokens in all, average for people's API keys | OpenRouter, October 2026 | [State of AI 2026](https://openrouter.ai/state-of-ai/2026) |
| Chat, low end | median 1,020 read, 129 written (own sum) | 19,366 requests, 2023 | [Azure trace](https://github.com/Azure/AzurePublicDataset/blob/master/AzureLLMInferenceDataset2023.md) |
| Chat, high end | median 6,909 read, 350 written (own sum) | 12,031 requests | [Mooncake conversation trace](https://github.com/kvcache-ai/Mooncake/tree/main/FAST25-release) |
| Questions over documents | median 3,336 read, 309 written; middle half 2,315 to 4,764 (own sum) | 34,987 requests | [RAGPulse](https://github.com/flashserve/RAGPulse) |
| Summaries | 2,892 read, 87 written, average | 6,892 meeting segments | [MeetingBank](https://aclanthology.org/2023.acl-long.906/) |
| Code completion | median 1,469 read (own sum) | 8,819 requests, 2023 | [Azure trace](https://github.com/Azure/AzurePublicDataset/blob/master/AzureLLMInferenceDataset2023.md) |
| Code, large | "routinely exceed 20K input tokens" | OpenRouter, 2025 | [State of AI](https://arxiv.org/abs/2601.10088) |
| Agent, one step | average 8,596 read, 182 written (own sum) | 23,608 requests | [Mooncake tool and agent trace](https://github.com/kvcache-ai/Mooncake/tree/main/FAST25-release) |
| Agent, whole task | 265,104 read (75% from cache), 3,639 written, 30 steps | one shopping checkout | [Building Browser Agents](https://arxiv.org/abs/2511.19477) |
| Agent, whole task | 96,000 and 169,000 tokens in all | WebArena-Lite and Online-Mind2Web | [CATTS](https://arxiv.org/abs/2602.12276) |
| Agent, caching | 91% of what agents read came from cache | OpenRouter, November 2026 | [State of AI 2026](https://openrouter.ai/state-of-ai/2026) |

## How the agent figure is built

A step of 8,600 tokens, times 10, 20 or 30 steps, reads 86,000, 172,000 or 258,000 tokens. That lines up with the three whole tasks above
(96,000, 169,000 and 265,104). The middle one is shown and the other two make the range. 75% of the reading is taken as repeated, from the
one task that reported it. OpenRouter's 91% would make agents cheaper, so this leans towards a higher bill.

## What nobody has published

- **Sorting and tagging.** No measured request size, so 600 tokens is our own estimate and the page says so.
- **Job applications.** No measurements at all. One popular open-source bot, [AIHawk](https://github.com/feder-cr/Jobs_Applier_AI_Agent), says "a few cents" each and gives no figures.
- **Whether a cheap model does the job well.** These are sizes, not results. A price here is not proof that a model can do the work.

## How it was done

agy searched for sources twice and was told not to estimate. Each figure used was then checked in the original paper or records. agy
reported that nothing measured existed for questions over documents. A separate search found RAGPulse.
