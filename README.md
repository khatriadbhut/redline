<div align="center">

<img src="docs/brand/app-icon.svg" alt="The Meterline mark: a round letter M drawn as a dial, with a needle" width="72">

# Overkill

**Is your AI stronger than the job needs?**

Say what you use AI for. Overkill, by Meterline, shows what the bill should be and which cheaper models would do the same work, with every sum and source.

It's for the engineer who owns the API keys at a small software company and has just been asked why the bill went up.

### [Open the live site](https://overkill-llm.netlify.app)

[Demo](#demo) · [How it works](#how-it-works) · [Quick start](#quick-start) · [Decisions](#decisions) · [Where things are](#where-things-are) · [Build log](BUILD_LOG.md)

</div>

<br>

<p align="center">
  <img src="docs/landing.png" alt="The landing page: a dial of one month. The black part says $288 is enough, the orange part says $3,287 is overkill, and the headline is Your AI bill should stop on the 3rd" width="100%">
</p>

<p align="center">
  <sub>One month on a dial. <strong>Black</strong> is what the work needs. <strong>Orange</strong> is overkill.</sub>
</p>

## Demo

<p align="center">
  <img src="docs/demo.gif" alt="The whole path on the live site: the landing page, describing a support bot and a tagging job in one sentence, checking what was understood, the finished bill, and the public link" width="100%">
</p>

<p align="center">
  <sub>Recorded on the live site and sped up about 2×. Describe the work, check it, see the bill, share it. <a href="docs/demo.mp4">Full demo video</a>, about one minute.</sub>
</p>

---

## How it works

No login. Email is asked for only after you have seen the result.

<table>
<tr>
  <td width="60%"><img src="docs/review.png" alt="A dial in three parts: the job, the AI and how often. Black was said, orange was guessed"></td>
  <td valign="top">
    <strong>1. Say it in your own words</strong><br><br>
    An AI reads your description and fills in the form. Black is what you said. Orange is what it guessed.<br><br>
    Tap any underlined word to change it. If the AI is off, a simpler reader takes over, and you can always type the numbers yourself.
  </td>
</tr>
<tr>
  <td width="60%"><img src="docs/bill.png" alt="The result: 92% of this bill is overkill, with one bar for each job"></td>
  <td valign="top">
    <strong>2. See what to change</strong><br><br>
    Each job gets its own bar, a cheaper model that is good enough, and a reason.<br><br>
    The sums are plain code, not AI. Savings are applied in order, so nothing is counted twice: a cheaper model, then routing, batch and caching.
  </td>
</tr>
<tr>
  <td width="60%" align="center"><img src="docs/phone.png" alt="The result on a phone" width="260"></td>
  <td valign="top">
    <strong>3. Share it</strong><br><br>
    Every bill can have its own public link, with your email and company left out. The link preview shows the saving:<br><br>
    <img src="docs/preview-image.png" alt="Link preview with the dial and what is enough">
  </td>
</tr>
</table>

| | |
|---|---|
| **Prices** | 32 models from seven providers, each traced to an [official page](PRICING_SOURCES.md) |
| **Good enough** | Decided from [published benchmarks](MODEL_TIERS.md), one per kind of work |
| **Checks** | [170 tests](TESTS.md), 21 cases for the AI reader, and CI on every push |

---

## Quick start

You need Node 22 and Postgres.

```bash
npm install
createdb overkill
cp .env.example .env.development.local     # set DATABASE_URL
DATABASE_URL=postgres://localhost:5432/overkill npm run db:migrate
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

---

## Where things are

| Folder | What's in it |
|---|---|
| `app/`, `components/` | Pages and interface |
| `lib/engine/` | The sums. No network, no clock, no AI |
| `lib/pricing/` | Every price and benchmark score, with sources |
| `lib/tiers.ts` | Which model is good enough for what |
| `lib/intake/` | The one LLM call: prompt, schema, checks |
| `lib/server/` | Database, limits, spend cap, email |
| `evals/`, `tests/` | What is tested and how: [TESTS.md](TESTS.md) |

| To read about | Open |
|---|---|
| How it was built | [BUILD_LOG](BUILD_LOG.md), [DEVLOG](DEVLOG.md), [RETRO](RETRO.md), [decisions](decisions.md) |
| How it works inside | [ARCHITECTURE](ARCHITECTURE.md), [PROMPTS](PROMPTS.md), [TESTS](TESTS.md) |
| Where the numbers come from | [PRICING_SOURCES](PRICING_SOURCES.md), [MODEL_TIERS](MODEL_TIERS.md), [RESEARCH](RESEARCH.md) |
| The business side | [GTM](GTM.md), [UNIT_ECONOMICS](UNIT_ECONOMICS.md), [METRICS](METRICS.md), [LANDING_COPY](LANDING_COPY.md), [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) |

<div align="center">
<sub>Meterline is a fictional company, made up for a hiring assignment.</sub>
</div>
