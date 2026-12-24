# Retro

> **Draft, written by Claude Code from the build record. Adbhut: check it, put it in your own words, and fill in question 5 before submitting.** Everything described here happened, and the commits and [decisions.md](decisions.md) back it up.

## 1. The hardest bug, and how it was found

The live site couldn't save anything. Locally, sharing a bill worked, and all 83 tests passed, seven of them against a real database. On Netlify the pages loaded, but "Make a public link" answered "We couldn't save the report."

The first suspect was the database itself. It had been created minutes earlier, during that same deploy, so maybe it wasn't ready, or its tables had never been made. `netlify database status` seemed to confirm that: three migrations "pending". That was a false trail. The command describes the local copy, not the live one, and the deploy log said the setup had finished in 4.3 seconds.

The function logs settled it: `connect ECONNREFUSED 127.0.0.1:5432`. The live server was looking for Postgres on its own machine. That address exists in one place only, the settings file on the laptop. Next.js reads `.env.local` for production builds as well as development, and because the deploy was built on the laptop, the file was packed into the server bundle. The code prefers `DATABASE_URL` when it's set, so the leaked value beat Netlify's.

The quick fix was to delete the file. The better one was to ask what else could have been in it. That time it was a localhost address. With an API key in the same file, the key would have been uploaded too. So local settings moved to `.env.development.local`, which production builds ignore, and the deploy now stops if a file that would be packed is present. The guard was tested by creating one.

The lesson was to read the live logs first. Two theories came before them, and both were wrong.

## 2. A decision that was reversed

The first engine assumed a new model would write as many output tokens as the old one. It's the obvious assumption, and most calculators make it.

It broke on the most common case there is: leaving GPT-4o. GPT-4o answers straight away. Its replacements think first, and the thinking is billed as output. A job that tags tickets with 30 tokens of output looked almost free on GPT-6 Luna: $7.50 a month instead of $360. In real life Luna would think before each tag, and the bill would be several times higher.

The choice was between a footnote and a change to the sums. A footnote was tempting, because no provider publishes how many thinking tokens a request uses. But a warning under a wrong number is still a wrong number, and the headline is what people share.

Artificial Analysis publishes what it paid to run each model on a set of single questions. Dividing by the price gave about 1,745 output tokens a question for Luna and 1,350 for Claude Haiku 5.5, both at medium effort. The engine now adds 1,500 to every request when someone leaves a model that doesn't think. Those test questions are hard, so the figure is probably too high for tagging, which makes the saving look smaller rather than larger.

It also changed the answer. For ticket tagging, the recommendation moved from Luna to Gemini 3.5 Flash-Lite, which barely thinks by default. Google's own guide suggests Flash-Lite for extraction, so the corrected sums now agree with the people who make it.

## 3. How the intake prompt evolved

The input that broke version 1 was the brief's own example:

> "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

The reply had two lines, as it should. The support bot was on `gpt-4o`. The nightly job was on `gpt-6.2-sol`, a model the visitor never mentioned.

The model had followed instructions. The prompt said to use `gpt-6.2-sol` when no model is named, and the second half of the sentence names none. A person reading it would assume both jobs run on the same thing. The mistake matters, because the two models have different prices, so that line's "today" cost was wrong before any saving was worked out.

The evals didn't catch it. They scored 389 out of 389, because the case never checked the second line's model. It turned up when the raw replies were read by eye, which only happened because a perfect score looked suspicious.

There were two fixes. The prompt now says that a job with no model of its own uses the one named for the other jobs, and that a borrowed name doesn't count as something the visitor said. The case now checks that model and that it is marked as a guess. Version 2 passed all 391 checks.

The suspicion was right about something else too. The evals run through agy, an agent that can open files, and the first run happened inside the repo, next to the expected answers. It now runs from an empty folder. The score stayed the same, but only the second run counts as evidence.

The bigger surprise came on the live site: the first real call failed outright. The schema library writes the limits of a safe integer on every whole number, and Gemini refuses a request that contains them. The evals had gone through agy on a stronger model, so 391 of 391 said nothing about that. Run against the real model, the same cases passed 373 of 390. After one worked example and two stricter checks in code, that became 383 of 389, with every number right.

## 4. How AI coding tools were used

**Claude Code** wrote nearly all of the code and the first draft of every document, in one long session. It was told to finish the assignment end to end, follow Adbhut's saved design rules, and log each decision. Adbhut chose the hosting, set the design rules, and decided how agy should be used. The speed came from a workflow he already had: a library of 925 design references, written design rules, saved research, and two agents set against each other. **agy** (Gemini) reviewed the plan, the code and the screens, wrote 20 eval cases, and designed 35 attacks on the API.

agy earned its place as a reviewer. It found that a number box could show old text while the bill used a different number, that a double click sent two emails, and that a null character in a job name crashed the server. It also checked a sum by hand and found the yearly figure was $5 out.

**What the tools weren't trusted with:** prices, benchmark scores and customer interviews. Every price was read from the provider's page on the day. The interviews are left blank, because an AI can't have a conversation with a customer.

**One time a tool was wrong and was caught.** Reviewing the plan, agy listed two "factual errors": that Together's 50% batch discount covers chat models, and that DeepSeek had dropped its off-peak prices. It sounded sure of both. Both pages were already saved, so they could be checked. Together's list of discounted models has two entries, both for audio. DeepSeek's table shows peak and off-peak prices today. agy was remembering an older version of the world. Accepting its corrections would have put false savings on every Together line.

The rule that came out of it: a reviewer's finding is a claim to check, not an instruction. Thirteen findings came from the code review, twelve were accepted, and each has a line in the decision log.

## 5. Self-rating

> Adbhut: these are yours to score. The notes are evidence from the record, to argue with.

- **Discipline: _/10.** The work happened in one stretch across 23 and 24 December, not spread over the week.
- **Code quality: _/10.** Typed throughout, 170 tests, one engine shared by the browser and the server. The event tracking described in METRICS.md isn't built.
- **Design sense: _/10.** The first version was crowded, with 197 words on the first screen, and Adbhut sent it back. He rejected the second too, because it showed no sign of the research. The third is built on one idea, a dial of the month, and he approved the pictures before any code was written.
- **Problem-solving: _/10.** The thinking-token fix and the leaked settings file are the two best examples.
- **Product thinking: _/10.** Noticing that the tool shrinks Meterline's own revenue. No real user has tried it yet.
