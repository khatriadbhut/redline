# Redline

**[redline-llm.netlify.app](https://redline-llm.netlify.app)**

Redline shows what your LLM API bill should be. Describe the models you run and it finds the cheaper setup that still does the job, with every sum and source shown. It's for the engineer who owns the API keys at a small software company and has just been asked why the bill went up.

![The landing page: $3,575 with a red line through it, $288 below, and the headline See what your LLM bill should be](docs/landing.png)

| Check what it understood | See what to change |
|---|---|
| ![Each job as a sentence with editable gaps](docs/review.png) | ![The result, with the yearly saving](docs/bill.png) |

On a phone, and the preview image each shared bill gets:

| | |
|---|---|
| ![The result on a phone](docs/phone.png) | ![Link preview showing the old and new totals](docs/preview-image.png) |

**Demo video:** [docs/demo.mp4](docs/demo.mp4)

## Quick start

You need Node 22 and Postgres.

```bash
npm install
createdb redline
cp .env.example .env.development.local     # set DATABASE_URL
DATABASE_URL=postgres://localhost:5432/redline npm run db:migrate
npm run dev                                # http://localhost:3000
```

The form, the bill and the sums work with no keys at all.

| Command | What it does |
|---|---|
| `npm test`, `npm run lint`, `npm run typecheck` | What CI runs |
| `npm run eval` | Scores the intake prompt on 21 cases. Needs `GEMINI_API_KEY`, or add `-- --via agy` |
| `npm run docs` | Rewrites PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md from the code |
| `npm run alerts` | After a price change, lists who should hear about it. Add `-- --send` to email them |

### Environment variables

| Name | Needed for | Without it |
|---|---|---|
| `DATABASE_URL` | Sharing, saving, limits | On Netlify the platform's database is used |
| `GEMINI_API_KEY` | Reading descriptions | The text box says it's off and the form still works |
| `LLM_DAILY_CAP_USD` | Daily limit on that key | $2. Anything above $5 counts as $5 |
| `INTAKE_AI` | Set to `off` to switch the AI off | On, if there is a key |
| `RESEND_API_KEY`, `EMAIL_FROM` | Emailing the report link | Leads are saved and the page says no email went out |
| `IP_HASH_SALT` | Hashing addresses for rate limits | A fixed value, fine for local work only |
| `SITE_URL` | Links in emails and previews | Netlify's own address |

### Deploy

```bash
netlify link            # or: netlify sites:create
netlify env:set IP_HASH_SALT "$(openssl rand -hex 32)" --secret --context production
netlify deploy --build          # preview
netlify deploy --build --prod   # live
```

Netlify creates the Postgres database and runs `netlify/database/migrations` by itself.

## Decisions

Five trade-offs that shaped it. All of them, with who made each one, are in [decisions.md](decisions.md).

1. **Tiers come from scores, not opinion.** Each model's tier is computed from one published benchmark per task, with the cut-offs in one table. We lose nuance: no benchmark is quite "support chat". But anyone can check a placement or argue with a cut-off, and nobody has to take our word for it.
2. **The estimates lean against us.** Leaving a model that doesn't think adds 1,500 output tokens to every request. Moving to Claude multiplies tokens by 1.3. One routed request in ten is paid for twice. The savings look smaller than a rival's would, and an engineer who checks them will find them too low, not too high.
3. **Routing is shown but not counted on "must stay frontier" jobs.** Adding it would make the headline bigger. It would also ignore what the visitor just told us.
4. **Nothing is stored until you share or save.** We lose data on everyone who leaves. In return, "is my data stored?" has a one-sentence answer, and the main path works with the database down.
5. **The model must quote you.** A field counts as "you said this" only if the model copies words that are really in your text. It's stricter than asking for a confidence score, and it sometimes marks a correct value as a guess. That costs a glance. The opposite mistake costs a wrong bill.

## Where things are

| | |
|---|---|
| `lib/engine` | The sums. No network, no clock, no AI |
| `lib/pricing` | Every price and benchmark score, with sources |
| `lib/tiers.ts` | Which model is good enough for what |
| `lib/intake` | The one LLM call: prompt, schema, checks |
| `lib/server` | Database, limits, spend cap, email |
| `app`, `components` | Pages and interface |
| `evals`, `tests` | [TESTS.md](TESTS.md) |

More: [ARCHITECTURE](ARCHITECTURE.md), [PRICING_SOURCES](PRICING_SOURCES.md), [MODEL_TIERS](MODEL_TIERS.md), [PROMPTS](PROMPTS.md), [GTM](GTM.md), [UNIT_ECONOMICS](UNIT_ECONOMICS.md), [METRICS](METRICS.md), [LANDING_COPY](LANDING_COPY.md), [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md), [BUILD_LOG](BUILD_LOG.md), [RETRO](RETRO.md)

Meterline is a fictional company, made up for a hiring assignment.
