# Customer conversations

> **Two conversations, not three.** I didn't take notes, so these are written from memory on 24 December. They are what each person told me, in my words, and not direct quotes. The third conversation didn't happen.

## Conversation 1: Utsav Sharma

- **Role:** fourth-year student at IIT Roorkee, Mathematics and Computing. Has worked at Trinity, Atheon and Enclave, and was a Protocol Fellow at the Ethereum Foundation (from his LinkedIn).
- **Company stage:** a student and developer, not speaking for a company.
- **AI spend:** probably about $300 a month. This is an estimate.

**What he said, from memory**
- It is good enough as it is, but the accuracy could be improved a bit.
- It takes tool calls and the other intricacies into account.
- He loved the product design.

**Most surprising:** he went to the accuracy first, and he noticed that tool calls are counted. An agent makes many calls for one task, so pricing it as one call would make the bill far too low.

**What it changes:** nothing in this version. It is the reason measuring tokens on the visitor's own prompts comes first on the list, in place of our flat guess.

## Conversation 2: Rishik Pulhani

- **Role:** third-year student at IIT Roorkee, Mathematics and Computing. Developer, open-source contributor and writer (from his LinkedIn).
- **Company stage:** a student and developer, not speaking for a company.
- **AI spend:** about $100 a month. This is an estimate.

**What he said, from memory**
- He really liked the interface, the typography and the logo.
- It is interactive, and still nothing on it is unnecessary.

**Most surprising:** he talked about the design and not about the saving.

**What it changes:** nothing in this version. It supports keeping one idea on each screen. It also shows what I should have asked: whether he believed the number.

## What these two don't tell us

Both are students I know, so they were likely to be kind. Neither runs a company's AI bill, which is who the tool is for. The third call should be with someone who does, using the questions below.

## Who to ask

Anyone who pays for LLM API calls: a founder from the campus incubator, an alumnus at a startup that ships an AI feature, someone from a hackathon with a live product. Ten minutes on a call is enough.

A message you can send:

> Hi, I'm building a free tool that shows where an LLM API bill can be cut. Could I ask you about yours for ten minutes? I'm not selling anything. I'd like to watch you try it and hear what you don't believe.

## What to ask

1. Which models do you use, and who picked them? When did you last look at that choice?
2. What did you pay last month? What made it go up?
3. Have you tried a cheaper model? What happened?
4. Now try the tool with your real numbers. Say what you think out loud. *(Stay quiet and write down where they stop.)*
5. Do you believe the number at the end? What would make you believe it?
6. What would stop you switching this week?
7. Would you show this page to someone at work? Who?

Write down exact words. The brief asks for at least three direct quotes from each person.

## What the next calls should test

The bill rests on guesses nobody outside has checked. These are the three most worth being wrong about:

1. **People can describe their usage.** If they don't know how many requests they send, the tool should start from last month's bill.
2. **They believe a cheaper model will do the job.** If they don't, the bill needs a way to test their own prompts before it shows a saving.
3. **They would show the page to a colleague.** If they wouldn't, sharing can't be how the tool spreads.
