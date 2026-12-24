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
| 23 | 2026-12-23 | 10% of routed requests are charged twice, for ones the router gets wrong | agy, accepted | A router that never misjudges is an invented saving |
| 24 | 2026-12-23 | Kept "waiting work gets batch or caching, never both", and described it as our cautious choice | agy, adapted | agy is right that Anthropic and OpenAI do stack them |
| 25 | 2026-12-23 | Kept Together at no batch saving, and DeepSeek's off-peak price | agy, rejected | agy said both were wrong from memory. I re-read both live pages: Together's discount list has two audio models, DeepSeek's table shows peak and off-peak |
| 26 | 2026-12-23 | Kept one 1,500-token thinking allowance instead of one per model and task | agy, adapted | Per-question medium-effort data could only be derived for two models |
| 27 | 2026-12-23 | Name: Redline | agy and Claude | Marking up a document in red, and it sits well beside "Meterline". Known risk: the word also names a US lending-discrimination practice, and legal tools use it |
| 28 | 2026-12-23 | Text box is a shortcut; the form is on the same page and works without it | agy, accepted | People who distrust an AI guess can start with the form |
| 29 | 2026-12-23 | Next.js, TypeScript, Postgres on Netlify | Claude | Link previews need server-rendered tags and images. Netlify includes the database, and the account already exists |
| 30 | 2026-12-23 | Gemini 3.5 Flash-Lite reads descriptions | Claude | Google recommends it for extraction, about $0.002 a call, has a free tier. It is also what our own engine picks for this job |
| 31 | 2026-12-23 | Daily LLM cap defaults to $2, can't be set above $5; worst-case cost is set aside before each call | Claude | Checking after the call lets parallel calls overspend |
| 32 | 2026-12-23 | No database means no AI call | Claude | Without it the budget can't be checked |
| 33 | 2026-12-23 | One intake call, no retry, 12-second limit | Claude | The visitor is waiting and the form is right there |
| 34 | 2026-12-23 | A field counts as "you said this" only when the model quotes words that are in the visitor's text | Claude | Asking a model "did you infer this?" is asking it to mark its own homework |
| 35 | 2026-12-23 | Nothing is stored until someone presses share or save | Claude | The honest answer to "is my data stored?" should be short |
| 36 | 2026-12-23 | The server recalculates every saved report | Claude | Otherwise anyone could publish a report with a made-up saving |
| 37 | 2026-12-23 | agy wrote 20 eval cases; I loosened two with ambiguous wording and added the brief's example | agy, adapted | "10k nightly summaries" can mean per month or per night |
| 38 | 2026-12-23 | Evals run agy from an empty folder | Claude | The first run scored 389/389 from inside the repo, where agy could have read the answers. The rerun matched |
| 39 | 2026-12-23 | A job with no model named inherits the other jobs' model | Claude | Found by reading raw replies: the brief's own example gave the second job a model nobody mentioned |
| 40 | 2026-12-23 | Look: green-bar computer printout, marked up in red pen. The whole site is one continuous sheet | Claude, tested on agy | Computer time was billed on this paper in the 1970s, and LLM tokens are metered the same way. The green bars are the table rows and red is only ever a correction |
| 41 | 2026-12-23 | No handwriting font, paper texture, curl or shadow; feed holes on wide screens only | agy, accepted | Fake handwriting makes exact sums look improvised |
| 42 | 2026-12-23 | Archivo for text and headings, Azeret Mono for figures | Claude | Both are in Adbhut's type library. Azeret Mono comes from OCR and early computer type |
| 43 | 2026-12-23 | Levers drawn as a waterfall, one red for every cut | Claude | Each bar starts where the last one ended, which shows that nothing is counted twice |
| 44 | 2026-12-24 | Share button moved under the headline, from the bottom of the page | Claude | That's the moment someone wants to pass it on |
| 45 | 2026-12-24 | Shared reports end with "Mark up your own bill" and have no lead form | Claude | The reader isn't the bill's owner; the useful next step is their own bill |
| 46 | 2026-12-24 | Shared reports ask search engines not to index them | Claude | People share a link with someone, not with Google |
| 47 | 2026-12-24 | No testimonials on the site | Claude | Adbhut's rule against fake social proof. The brief's mocked block is in LANDING_COPY.md, labelled as mocked |
| 48 | 2026-12-24 | Netlify confirmed over Vercel | Adbhut | Database included, account already signed in |
| 49 | 2026-12-24 | Yearly saving is 12 times the monthly figures as shown | agy, accepted | It checked our sum: ($3,575 - $288) x 12 is $39,444 and we printed $39,449 from unrounded values |
| 50 | 2026-12-24 | Lower scores are printed next to our bar for the tier | agy, accepted | "0.35, down from 0.71" beside "meets our strong bar" looked like a contradiction |
| 51 | 2026-12-24 | Optional routing moved below "After" in the chart | agy, accepted | An uncounted bar in the middle broke the staircase |
| 52 | 2026-12-24 | The call checkbox starts unticked | agy, accepted | Pre-ticked consent costs trust |
| 53 | 2026-12-24 | "Make a public link" stays the main button on a result | agy, rejected | Sharing is the growth loop the brief asks for, and the text under it says exactly what becomes public |
| 54 | 2026-12-24 | Price-alert signups are real: `npm run alerts` marks saved bills again and emails people whose saving grew | Claude | The page promises that email |
| 55 | 2026-12-24 | PRICING_SOURCES.md and MODEL_TIERS.md are generated, with a test that fails on drift | Claude | Hand-kept price lists go stale |
| 56 | 2026-12-24 | Number boxes forget what was typed when the value changes from outside | agy, accepted | Worst bug found: after "Use the example bill" a box could show old text while the bill used the new number |
| 57 | 2026-12-24 | A late AI reply no longer overwrites lines edited while waiting | agy, accepted | Losing someone's typing is worse than asking them to press the button again |
| 58 | 2026-12-24 | Saved drafts are checked field by field when read back | agy, accepted | A damaged one crashed the page on every reload |
| 59 | 2026-12-24 | One request claims each email before sending | agy, accepted | A double click sent two |
| 60 | 2026-12-24 | Control characters are stripped from names | agy's attack test | A null character in a job name caused a 500 from Postgres |
| 61 | 2026-12-24 | Model options show the long-prompt price when it applies | agy, accepted | The price and the monthly cost disagreed |
| 62 | 2026-12-24 | An empty cap setting means the default, not $0; body size is checked before reading; off Netlify the last forwarded address is used | agy, accepted | Small, real, cheap to fix |
| 63 | 2026-12-24 | Routing stays one tier below what was asked for, not below the current model | agy, rejected | A "good enough" line kept on a frontier model already allows Strong for everything, so Basic is the right step down. I fixed the comment that said otherwise |
| 64 | 2026-12-24 | GitHub repo is private until Adbhut makes it public | Claude | It isn't ready to submit without the three real conversations |
| 65 | 2026-12-24 | Local settings live in `.env.development.local`, and the deploy build refuses to run beside a `.env.local` | Claude | The first live deploy shipped my local database address inside the bundle and couldn't save anything. A real key in that file would have shipped too |
| 66 | 2026-12-24 | "Remove" sits beside the Job label | Claude | Elsewhere it could collide with an "our guess" tag |
| 67 | 2026-12-24 | PROMPTS.md is generated from the running prompt | Claude | A copied prompt is out of date after the first edit |
| 68 | 2026-12-24 | The live site reads descriptions through Netlify's AI gateway | Claude | It supplies a Gemini key by itself, so no key of Adbhut's is needed or at risk |
| 69 | 2026-12-24 | Live daily cap set to $0.03, not $2 | Claude | The free plan has 300 credits a month for all of Adbhut's sites, and all of them pause at zero. AI costs 180 credits a dollar. Three cents a day is at most 5.4 credits |
| 70 | 2026-12-24 | Test on preview deploys; production deploys only when something is ready | Claude | A production deploy costs 15 credits, a preview none |
| 71 | 2026-12-24 | Safe-integer limits are removed from the schema sent to Gemini | Claude | It refused every request because of them. Found on the live site, not by the evals |
| 72 | 2026-12-24 | A quote for a count needs a digit, and a quote for a model needs that model's name | Claude | The production model backed guesses with real but vague words |
| 73 | 2026-12-24 | A nightly volume with no "per night" or "per month" is read as the monthly total | Claude | It has two fair readings, and this one claims the smaller saving |
| 74 | 2026-12-24 | Stopped tuning at 383 of 389 on the production model | Claude | All values were right; further changes would fit the test, not visitors |
| 75 | 2026-12-24 | Full redesign. The printout look, feed holes, green bars and mono type are gone | Adbhut | "Congested, doesn't convey the message, too much going on". The first screen had 197 words; Mercury, Copilot, Vantage and Stripe Billing have 37 to 53 |
| 76 | 2026-12-24 | One device does everything: a red line. It strikes the price, makes the logo, draws the chart, shows progress and ends the page. Nothing else is red | Claude, from the research | Increase builds its brand on one shape, Wise on one colour and one action |
| 77 | 2026-12-24 | Special Gothic, with its Expanded One cut for prices and headlines | Claude | Compared ten free faces on real prices. Its wide figures belong to no template, and one family covers both jobs |
| 78 | 2026-12-24 | A landing page with one message; the tool on its own screens: one question, a check, the bill | Adbhut and Claude | One decision per screen. The old page asked for ten fields under a headline |
| 79 | 2026-12-24 | The form is sentences with gaps | Claude | All ten fields the brief needs, read in seconds, and still real inputs and selects underneath |
| 80 | 2026-12-24 | Options, notes and assumptions wait behind each job | Claude | Needed for trust, not for the first look. A single job opens by itself |
| 81 | 2026-12-24 | "Per month" beside the numbers, exact cents in the chart, a button that stays in view, focus in the question box | agy, accepted | The chart's rounded figures didn't add up |
| 82 | 2026-12-24 | Kept the red ending | agy, rejected | It judged a still. On the page it is the line itself, thickening as you scroll |
| 83 | 2026-12-24 | The second design (big type on flat colour) is rejected. The next one is modern 2D, close to Apple's interface style, with no 3D objects | Adbhut | It looked generic and showed no trace of the research |
| 84 | 2026-12-24 | The name Redline goes. The replacement isn't chosen yet; "Overkill" is proposed | Adbhut | The name doesn't tell anyone what the tool does, and the brief says naming is part of the test |
| 85 | 2026-12-24 | Meterline's logo is an M cut from a round dial, with one needle leaning to low | Adbhut, from Claude's drawings | The M and the needle in the dial were his idea. Six rounds, judged beside famous logos. A low needle is what Meterline sells |
| 86 | 2026-12-24 | The logo has three drawings: the mark, a lighter one for the name, and a wider-gapped one for 32px and below | Claude | At 16px the normal gap is under one pixel and fills in |
| 87 | 2026-12-24 | Orange #ff4d12 is the brand colour | Adbhut, from Claude's proposal | It works on black and white, and the two real companies called Meterline use purple and blue |
| 88 | 2026-12-24 | The name is Overkill | Adbhut, from Claude's proposal | It says the problem in one word: paying for a stronger AI than the job needs |
| 89 | 2026-12-24 | The comparison is a dial of one month. Black is needed, orange is extra, everywhere on the site | Adbhut approved the pictures | It comes from the logo, and it explains the product without a paragraph |
| 90 | 2026-12-24 | Little text, in words someone outside software understands | Adbhut | "AI" instead of "LLM" on the pages, and a one-line explanation of tokens, caching and batch where they appear |
| 91 | 2026-12-24 | Cut the landing page to a dial, one box, one comparison and the questions. Gone: day numbers, tick marks, four example jobs, a closing banner and two extra ways to start | Adbhut asked for less, Claude chose the cuts | "Still not minimal." The examples and the form are still on the next page for people who need them |
| 92 | 2026-12-24 | Movement that explains: the month fills up and the needle goes back, prices fall to what is needed, and the needle searches while the AI reads | Adbhut asked for dynamic elements, Claude chose which | Each one shows money being spent or saved. No scroll effects or decoration. People who turn motion off see the finished page |
| 93 | 2026-12-24 | The dial can be moved by mouse, finger or arrow keys | Claude | Trying a day teaches the idea faster than a sentence |
| 94 | 2026-12-24 | Below the dial, two things to do instead of things to read: guess which reply costs 51 times more, and watch 23 AIs priced for one job | Adbhut wanted the rest of the page to be alive, Claude proposed the two | A visitor convinces themselves. Both use real replies and the same engine as the bill |
| 95 | 2026-12-24 | The page ends on the name, as wide as the screen, with a last letter that keeps growing | Adbhut asked for big branding at the end, Claude added the letter | The joke is the product: more than the job needs |
| 96 | 2026-12-24 | If the AI reader can't be reached, simple rules read the text instead | Adbhut hit the dead end, Claude proposed the fix | People should always get an answer. Whatever the rules don't find is marked as a guess or left empty |
| 97 | 2026-12-24 | Enter sends the box | Claude | Adbhut pressed it and got an empty line |
| 98 | 2026-12-24 | The name at the end is smaller and stands alone in the orange, and the scrollbar is hidden | Adbhut | It read as the answer to "What should yours be?" |
| 99 | 2026-12-24 | The orange ending holds "What should yours be?" and the name, which fills the width and stands on the bottom edge | Adbhut | Replaces decision 98. The small print moved above it, because nothing should sit under the name |
| 100 | 2026-12-24 | The simple reader understands lakh, million, headcounts, token counts, company names and two jobs | Claude's audit | It had read "5 lakh" as 5. Every sentence that failed is now a test |
| 101 | 2026-12-24 | A model that rarely admits it doesn't know is never suggested for chat or agents | Adbhut asked whether "good enough" could be trusted, Claude found the gap | MiniMax M3.1 Flash passed the agent test but made something up 94% of the time when it didn't know. One score per task wasn't enough |
| 102 | 2026-12-24 | Nothing typed in the box is refused | Adbhut | Even "hello" leads to a page of marked guesses. Replaces the "no job found" message |
| 103 | 2026-12-24 | All prices and scores checked again against the live pages. Two overall scores corrected: Gemini Carbon 53.4 to 53.5, DeepSeek V4.1 Flash 35.6 to 37.4 after its update | Claude's audit | Every price matched. Neither correction changes a recommendation |
| 104 | 2026-12-24 | An agent's task is priced as about 20 steps of 8,600 tokens, not one call of 8,000 | Adbhut asked where the number came from, research by Claude and agy | The old guess was one step. A bot applying to 100 jobs a day on Claude Opus 5.6 went from $144 to about $810 a month |
| 105 | 2026-12-24 | When a size is guessed, amounts are rounded and shown with a range | Adbhut approved | "$6.09" claimed a precision nobody has |
| 106 | 2026-12-24 | Every guess links to its source, and tagging says it has none | Adbhut approved | RESEARCH.md has the working |
| 107 | 2026-12-24 | "Would do" became "Worth testing", and the yearly saving is a headline number | Claude, after Adbhut's doubts and the brief | A public test score isn't proof for his job. The brief asks for three big numbers |
| 108 | 2026-12-24 | The question page is a dial in three parts that fill in as you type | Adbhut said the page didn't look nice, Claude proposed it | It was a search box on an empty page. Now it shows what is still missing, so nobody needs instructions or a form |
| 109 | 2026-12-24 | The check page is the same dial with one button. Black was said, orange is our guess, and every number waits behind "Change something" | Adbhut didn't want to pick things by hand | The brief needs the details shown and guesses marked before pricing. This does it at a glance |
| 110 | 2026-12-24 | The price chart says its jobs are examples, and that "Now" is the full price while the other bars include discounts | Claude, after Adbhut asked if the data was real | $800 against $13.60 mixes two things: a cheaper AI and the discounts. The page should say so |
| 111 | 2026-12-24 | Overkill goes live at overkill-llm.netlify.app. The old redline-llm address stops working | Adbhut, on Claude's proposal | The address should match the name before anyone is sent the link |
| 112 | 2026-12-24 | A model named in any word order, or a kind of work the text names, counts as said even if the AI forgets to quote it | Claude, from testing the live site | "gpt astra 6.3 bot" was marked as our guess, right after Adbhut typed it |
| 113 | 2026-12-24 | The quick reader takes "a nightly job that tags 200k tickets" as 200k a month, marked as a guess, as the AI does | Claude, from watching the demo | The dial said 6,040,000 while typing and 240,000 a page later |
| 114 | 2026-12-24 | Netlify's badge is switched off | Claude, following Adbhut's rule that nothing covers the page | It sat on top of the chart and the bill |
| 115 | 2026-12-24 | The big Overkill at the end rises letter by letter. The last "l" stops at the right height, then keeps going, and it replays each time you come back to it | Adbhut asked for it to arrive dynamically, Claude chose how | Tied to scrolling, only one letter moved and it was easy to miss. Now the movement says what the word means |
| 116 | 2026-12-24 | The last "l" goes up in one move, with no stop on the way | Adbhut: two parts "looks weird" | The pause was meant to say "enough", and it looked like a stutter |
| 117 | 2026-12-24 | The giant name ignores the mouse, and the page checks now click the ending button with a real mouse | Adbhut found the button dead | The empty space around the letters covered it on wide screens. The old checks only looked at whether it was there |
| 118 | 2026-12-24 | `DEVLOG.md` points to `BUILD_LOG.md` | Claude | Credex's form asks for a file the brief never mentions. Two copies of the log would drift apart |
| 119 | 2026-12-24 | The interviews page says none happened | Claude | The brief rejects invented ones, and the form has an answer for "I didn't get to it" |
| 120 | 2026-12-24 | The build log covers all six days, with zero hours for 19 to 22 December, and explains the workflow that made two days enough | Adbhut: other interviews, and a workflow with saved design libraries and orchestration | The brief wants an entry for days off, and says honest ones score higher |
| 121 | 2026-12-24 | The conversations page now has two, written from memory with no direct quotes. It replaces decision 119 | Adbhut | He had spoken to two people and hadn't told Claude, so the page wrongly said none had happened |
| 122 | 2026-12-24 | README laid out like the Amphion one: centred title, links, a moving demo, then pictures beside short explanations | Adbhut | Someone scanning it sees the product before the setup steps. Every required part is still there |
