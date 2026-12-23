# Architecture

```mermaid
flowchart LR
  subgraph Browser
    T[One question] --> F[Jobs as sentences<br/>saved in localStorage]
    F --> E1[Cost engine]
    E1 --> R[The bill]
  end
  subgraph Netlify
    I[POST /api/intake]
    P[POST /api/reports]
    L[POST /api/leads]
    S["/r/slug page and<br/>preview image"]
    E2[Same cost engine]
  end
  DB[(Postgres<br/>reports, leads,<br/>rate_limits, llm_spend)]
  G[Gemini 3.5 Flash-Lite]
  M[Resend]

  T -->|description| I
  I -->|limit and budget| DB
  I --> G
  I -->|checked lines and guesses| F
  R -->|share or save| P --> E2 --> DB
  R --> L --> DB
  L --> M
  DB --> S
```

## From a sentence to a report

1. **Read.** The visitor types a description. `/api/intake` checks its length, counts the request against that address's
   hourly limit, and sets aside the most the call could cost from today's budget. Then it calls Gemini once.
2. **Check.** The reply must be valid JSON, match the schema, and pass the same rules as a line typed by hand. Each "the
   visitor said this" claim needs a quote that is really in their text. Anything else is marked as a guess.
3. **Review.** Each job is shown as a sentence with editable gaps, and guesses have a dashed underline. No cost has been shown yet.
4. **Calculate.** `optimiseBill()` runs in the browser. It is plain TypeScript with no network, clock or randomness, so
   the same lines always give the same bill.
5. **Publish, if asked.** The browser sends the lines, never the results. The server runs the same function and stores
   what it gets, so nobody can publish a saving they typed in.
6. **Read back.** `/r/slug` and its preview image read only the `reports` table. Emails and company names live in `leads`,
   which that code never touches.

If step 1 or 2 fails for any reason, the visitor gets a sentence saying why, and the form still works.

## The engine

`lib/engine` applies four levers in a fixed order: model, routing, batch, caching.

- The first two decide **whose prices apply**. Every later discount is a share of that price, so they go first.
- Batch is a **published** discount. Caching depends on an **estimated** hit rate. Batch goes first so the estimate only
  covers what is left.
- Each lever's saving is the cost before it minus the cost after it. The four always add up to the drop in the bill, and
  a test checks that for every model, task and quality (`tests/engine/optimise.test.ts`).

The model is chosen on its cost **after** its own batch and caching, not its list price. A model with a cheap cache can beat
one with a lower input price.

The hit rate is `1 - e^(-lifetime / average gap)`, the chance that the last request came recently enough to leave the prefix
in the cache. At 40,000 requests a month and a 30-minute cache that is almost 100%. At 50 a month it is about 3%, and
because writes cost more than plain input, the engine correctly says not to bother.

## Why this stack

- **Next.js and TypeScript.** The growth loop is a link that looks good when pasted, which needs tags and an image made on
  the server for each report. The rest is a few quiet screens. The same engine file runs in both places.
- **Postgres on Netlify.** The rate limit and the spend cap both need an atomic "add and check". Netlify's database comes with
  the site, applies the migrations on deploy, and is ordinary Postgres, so any other one works through `DATABASE_URL`.
- **No UI kit and no ORM.** One stylesheet, four tables. Either would be more to read than what it replaced.
- **Gemini 3.5 Flash-Lite.** Google recommends it for extraction, and it costs about $0.002 a call.

## Keeping LLM cost and delay bounded

| Limit | Value | What happens |
|---|---|---|
| Description length | 2,000 characters | Refused before any call |
| Per address | 10 an hour | "Edit the lines below instead" |
| Daily budget | $2, and never above $5 whatever the setting says | The text box says so until midnight UTC; the form works |
| Output tokens | 3,000 | The call can't run on |
| Time | 12 seconds, no retry | Falls back to the form |

The budget is **reserved before the call**: one `UPDATE ... WHERE spent + this <= cap`. A check made after the call would let 30
requests arriving together all pass. A test sends 30 at once and exactly 10 fit. The amount reserved counts every byte
as a token, which can only be too high, and the difference is given back once the real cost is known. If a call times
out, the full amount stays reserved, because Google may still bill it. If the database is down, no call is made.

Addresses are stored as a salted hash, and old counters are deleted after a day.

## At 10,000 reports a day

That is one every 9 seconds, perhaps 5 a second at a peak. The calculation is free, since it runs in the visitor's browser.

1. **Preview images** would hurt first: each is drawn on request, and a popular link is fetched by many crawlers. Reports
   never change, so I'd cache the image at the CDN for a year.
2. **The LLM budget** runs out. At $0.002 a call, $2 covers about 1,000 descriptions. I'd raise the cap with the lead value,
   and cache replies by a hash of the text.
3. **Rate limits** write a row per request. I'd move them to Redis and leave the spend cap in Postgres, where it has to be right.
4. **Emails** are sent inside the request. I'd put them on a queue with retries, so a slow Resend doesn't slow the form.
5. **Storage** grows by about 4 KB a report, 15 GB a year. I'd store the lines and the date of the prices, recalculate on
   read, and delete reports nobody has opened in a year.
6. **Prices** would need an owner. A daily job that compares each provider's page with `models.ts` and opens a pull request.
