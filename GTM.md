# Go to market

## Who it's for

The **head of engineering or founding engineer at a Series A or B software company, 15 to 80 people, whose LLM bill passed $10,000 a month this year**. They picked a flagship model at launch, own the API keys, and can change a model without asking anyone. Below that size the bill isn't worth an afternoon. Above it, someone already has this job.

## The moment they need it

One of two things just happened:

1. **Finance forwarded the invoice and asked why.** They search "reduce openai api cost" or "openai bill too high".
2. **Their model is being switched off.** OpenAI shuts down GPT-4o, GPT-4o mini and GPT-4.1 on [14 January 2027](https://developers.openai.com/api/docs/deprecations). They have to choose a replacement this month, so "which model, at what cost" is today's job. They search "gpt-4o deprecation replacement" and "gpt-4o vs gpt-6 luna cost".

The second is better, because it has a date on it.

## Where they are

- Hacker News, r/LLMDevs and r/LocalLLaMA
- The MLOps Community Slack and the LangChain Discord
- Newsletters: TLDR AI and Latent Space. Simon Willison's blog, whose [llm-prices.com](https://www.llm-prices.com) they already use
- The FinOps Foundation, once a finance person is involved

## What won't work

Posting a calculator. Between 23 November and 22 December 2026, five LLM cost calculators were posted to Hacker News ([1](https://news.ycombinator.com/item?id=50606332), [2](https://news.ycombinator.com/item?id=50630243), [3](https://news.ycombinator.com/item?id=50637419), [4](https://news.ycombinator.com/item?id=50823593), [5](https://news.ycombinator.com/item?id=51007802)). Each got one point. [Tokenless](https://news.ycombinator.com/item?id=49099143), which switches models for you, got 71 points and 63 comments. People argue about whether a cheaper model holds up. They don't argue about multiplication.

## First 100 users in 30 days, no budget

| Days | What | Users |
|---|---|---|
| 1 to 14 | One page per retiring model: "GPT-4o goes off on 14 January. Here is what each replacement costs for five common jobs." Every example links to a live bill. Answer the open migration questions on the OpenAI forum and Reddit with the matching bill | 40 |
| 1 to 30 | Sixty hand-made bills. Find companies whose engineering blog or job posts name their model and volume, mark up an estimate, and send it to the engineer who wrote the post: "I guessed your numbers. What did I get wrong?" | 25 |
| 10 to 30 | One post with a claim people can test: "We priced six kinds of LLM work on 23 models. Once you've changed model, routing adds almost nothing." With the data | 20 |
| 1 to 30 | Shared bills. Each ends with "Mark up your own bill" | 15 |

## A channel only Meterline has

The gateway sees which cheaper models hold up. When it sends a request to a small model and has to retry on a large one, that is a real quality measurement on real work, and no benchmark has it. Publish it monthly as **the Downgrade Index**: "In December, 91% of classification moved from Astra to Luna stayed there" (an invented figure, to show the format). Every row links to Overkill. Nobody without a gateway can copy it.

## A good first week

- 400 visits, 100 bills marked up (25%)
- 15 public links made, 10 new bills started from them
- 4 bills still above $10,000 a month after the changes
- 1 call booked

If the 400 visits come and fewer than 40 people finish a bill, the form is the problem and promotion should stop until it's fixed.
