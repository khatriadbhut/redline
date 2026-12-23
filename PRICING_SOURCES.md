# Pricing sources

Every price the engine uses, in US dollars per million tokens at standard, global rates. This file is generated from
`lib/pricing/models.ts` by `npm run docs`, and a test fails if the two disagree.

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
  - Prompt caching: write $10 / read $0.4 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $4 / output $20 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Over 272,000 input tokens: input $16 / output $60, cache write $20 / read $0.8 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Over 272,000 input tokens: input $4 / output $15, cache write $5 / read $0.2 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
  - Prompt caching: write $1.25 / read $0.05 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $0.5 / output $2.5 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Over 272,000 input tokens: input $2 / output $7.5, cache write $2.5 / read $0.1 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Over 272,000 input tokens: input $0.2 / output $0.75, cache write $0.25 / read $0.02 — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Cache lifetime used: 30 minutes. 30-minute minimum lifetime, writes at 1.25x input (GPT-5.6 and later). — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23

Older models people can have today. The engine never recommends these.

- GPT-4o: input $2.5 / output $10 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-4o — checked 2026-12-23
  - Prompt caching: write $2.5 (no extra charge) / read $1.25 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $1.25 / output $5 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Shuts down 2027-01-14: https://developers.openai.com/api/docs/deprecations
- GPT-4o mini: input $0.15 / output $0.6 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-4o-mini — checked 2026-12-23
  - Prompt caching: write $0.15 (no extra charge) / read $0.075 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $0.075 / output $0.3 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Shuts down 2027-01-14: https://developers.openai.com/api/docs/deprecations
- GPT-4.1: input $2 / output $8 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-4.1 — checked 2026-12-23
  - Prompt caching: write $2 (no extra charge) / read $0.5 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $1 / output $4 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Shuts down 2027-01-14: https://developers.openai.com/api/docs/deprecations
- GPT-5.4: input $2.5 / output $15 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-5.4 — checked 2026-12-23
  - Prompt caching: write $2.5 (no extra charge) / read $0.25 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $1.25 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Over 272,000 input tokens: input $5 / output $22.5, cache write $5 / read $0.5 — https://developers.openai.com/api/docs/models/gpt-5.4 — checked 2026-12-23
- GPT-5.5: input $5 / output $30 per 1M tokens — https://developers.openai.com/api/docs/models/gpt-5.5 — checked 2026-12-23
  - Prompt caching: write $5 (no extra charge) / read $0.5 per 1M tokens, from 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-23
  - Batch: input $2.5 / output $15 per 1M tokens — https://developers.openai.com/api/docs/guides/batch — checked 2026-12-23
  - Over 272,000 input tokens: input $10 / output $45, cache write $10 / read $1 — https://developers.openai.com/api/docs/models/gpt-5.5 — checked 2026-12-23

## Anthropic
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
  - Prompt caching: write $5 / read $0.2 per 1M tokens, from 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23
  - Batch: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-23
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
  - Prompt caching: write $10 / read $0.2 per 1M tokens, from 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23
  - Batch: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-23
- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens, from 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23
  - Batch: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-23
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens, from 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-23
  - Over 100,000 input tokens: input $0.5 / output $2.5, cache write $0.625 / read $0.05 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Cache lifetime used: 5 minutes. 5-minute cache, writes at 1.25x input, every hit refreshes it. — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23

Older models people can have today. The engine never recommends these.

- Claude Opus 4.8: input $5 / output $25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
  - Prompt caching: write $6.25 / read $0.5 per 1M tokens, from 1,024 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23
  - Batch: input $2.5 / output $12.5 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-23
- Claude Sonnet 4.6: input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
  - Prompt caching: write $3.75 / read $0.3 per 1M tokens, from 1,024 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23
  - Batch: input $1.5 / output $7.5 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-23
- Claude Haiku 4.5: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
  - Prompt caching: write $1.25 / read $0.1 per 1M tokens, from 4,096 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-23
  - Batch: input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/build-with-claude/batch-processing — checked 2026-12-23

## Google
- Gemini Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Prompt caching: write $5 / read $0.2 per 1M tokens, from 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-23
  - Batch: input $2 / output $10 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Cache writes use the 1.25x rate that starts on 12 Jan 2027; they are free until then.
- Gemini Neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Prompt caching: write $3.75 / read $0.15 per 1M tokens, from 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-23
  - Batch: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Cache writes use the 1.25x rate that starts on 12 Jan 2027; they are free until then.
- Gemini Helium: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Prompt caching: write $1.875 / read $0.075 per 1M tokens, from 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-23
  - Batch: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Cache writes use the 1.25x rate that starts on 12 Jan 2027; they are free until then.
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Prompt caching: write $0.3 (no extra charge) / read $0.03 per 1M tokens, from 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-23
  - Batch: input $0.15 / output $1.25 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Cache lifetime used: 5 minutes. Gemini 4 rules from 12 Jan 2027: 5-minute default lifetime, writes at 1.25x input. — https://aistudio.google.com/docs/caching — checked 2026-12-23

Older models people can have today. The engine never recommends these.

- Gemini 3.1 Pro: input $2 / output $12 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Prompt caching: write $2 (no extra charge) / read $0.2 per 1M tokens, from 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-23
  - Batch: input $1 / output $6 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
  - Over 200,000 input tokens: input $4 / output $18, cache write $4 / read $0.4 — https://aistudio.google.com/docs/pricing — checked 2026-12-23

## Mistral
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-23
  - Prompt caching: write $0.7 (no extra charge) / read $0.07 per 1M tokens, from 64 tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-23
  - Batch: input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-23
  - Mistral's pricing FAQ still quotes $0.5 / $1.5 for “Mistral Large”; we use the Large 4 model card.
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/models/mistral-small-4-0-26-03 — checked 2026-12-23
  - Prompt caching: write $0.15 (no extra charge) / read $0.015 per 1M tokens, from 64 tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-23
  - Batch: input $0.075 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-23
  - The model card lists no cached price, so the documented default applies: 10% of input.
- Ministral 3 8B: input $0.15 / output $0.15 per 1M tokens — https://docs.mistral.ai/models/ministral-3-8b-25-12 — checked 2026-12-23
  - Prompt caching: write $0.15 (no extra charge) / read $0.015 per 1M tokens, from 64 tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-23
  - Batch: input $0.075 / output $0.075 per 1M tokens — https://docs.mistral.ai/inference/batch-processing — checked 2026-12-23
  - The model card lists no cached price, so the documented default applies: 10% of input.
- Cache lifetime used: 5 minutes. Mistral publishes no lifetime; we assume 5 minutes, the shortest any provider here documents. — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-23

## DeepSeek
- DeepSeek V4 Pro, off-peak: input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- DeepSeek V4 Pro, peak: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
  - Prompt caching: write free (billed as input) / read $0.022 off-peak, $0.044 peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
  - The engine charges live traffic $0.7975 / $2.3925: 35 of 168 hours a week are peak.
- DeepSeek V4.1 Flash, off-peak: input $0.15 / output $0.6 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- DeepSeek V4.1 Flash, peak: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
  - Prompt caching: write free (billed as input) / read $0.003 off-peak, $0.006 peak per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
  - The engine charges live traffic $0.1812 / $0.725: 35 of 168 hours a week are peak.
- Cache lifetime used: 60 minutes. Automatic, best effort, no lifetime published; we assume one hour. — https://api-docs.deepseek.com/guides/kv_cache — checked 2026-12-23
- DeepSeek has no batch API. Work that can wait runs in off-peak hours at half the peak price. — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23

## Together AI
- Kimi K3.1 Pro: input $2 / output $10 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
  - Prompt caching: write $2 (no extra charge) / read $0.2 per 1M tokens, from 1,024 tokens — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-23
- Muse Spark Open (Meta): input $1.25 / output $4.25 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
  - Prompt caching: write $1.25 (no extra charge) / read $0.15 per 1M tokens, from 1,024 tokens — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-23
- GLM-5.3 Flash: input $0.15 / output $0.5 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
  - Prompt caching: write $0.15 (no extra charge) / read $0.03 per 1M tokens, from 1,024 tokens — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-23
- MiniMax M3.1 Flash: input $0.15 / output $0.6 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
  - Prompt caching: write $0.15 (no extra charge) / read $0.015 per 1M tokens, from 1,024 tokens — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-23
- Cache lifetime used: 60 minutes. Entries typically last about an hour, best effort, writes are free. — https://docs.together.ai/docs/inference/chat/prompt-caching — checked 2026-12-23
- Together's 50% batch discount covers audio models only, so chat models save nothing by waiting. — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-23

## Groq
- gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-23
  - Prompt caching: write $0.33 (no extra charge) / read $0.17 per 1M tokens, from 1,024 tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-23
  - Batch: input $0.165 / output $0.355 per 1M tokens — https://console.groq.com/docs/batch — checked 2026-12-23
- gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-23
  - Prompt caching: write $0.17 (no extra charge) / read $0.09 per 1M tokens, from 1,024 tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-23
  - Batch: input $0.085 / output $0.18 per 1M tokens — https://console.groq.com/docs/batch — checked 2026-12-23
- Cache lifetime used: 120 minutes. Expires after 2 hours without use, writes are free, does not stack with batch. — https://console.groq.com/docs/prompt-caching — checked 2026-12-23

## Meterline
- Committed capacity: a flat 20% off list price. This is the assumption the assignment sets, not a published price.
