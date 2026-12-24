import { describe, expect, it } from "vitest";
import { checkDraft } from "@/lib/draft";
import { glimpse, readAnything, readSimply } from "@/lib/intake/simple";

const read = (text: string) => {
  const result = readSimply(text);
  return result && { ...result.lines[0], guessed: result.guesses["line-1"] };
};

describe("the reader with no AI in it", () => {
  it("reads what a visitor really typed", () => {
    const job = read("gpt astra 6.3 bot able to apply jobs for me everyday 100 jobs per day");
    expect(job).toMatchObject({ modelId: "gpt-6.3-astra", task: "agentic", requestsPerMonth: 3_000 });
    expect(job?.guessed).not.toContain("modelId");
    expect(job?.guessed).toContain("inputTokens");
  });

  it.each([
    ["A support bot on GPT-4o, about 40,000 chats a month", "gpt-4o", "chat", 40_000],
    ["gpt-4o-mini tags 200k tickets every night", "gpt-4o-mini", "classification", 6_000_000],
    ["Claude Opus 5.6 reviews 20,000 pull requests a month", "claude-opus-5.6", "code", 20_000],
    ["we summarise 500 calls per week with claude haiku 4.5", "claude-haiku-4.5", "summarisation", 2_167],
    ["Customers ask about their contracts, around 2,000 a day on Gemini Neon", "gemini-4-neon", "rag", 60_000],
    ["GPT-5.4 chat, daily, 1.5k", "gpt-5.4", "chat", 45_000],
    ["5 lakh messages a month on gpt-4o", "gpt-4o", "chat", 500_000],
    ["deepseek chat 2 million requests per month", "deepseek-v4.1-flash", "chat", 2_000_000],
    ["about a million chats monthly on haiku", "claude-haiku-5.5", "chat", 1_000_000],
    ["I have 200 users who each send 10 messages a day on GPT-6 Luna", "gpt-6-luna", "chat", 60_000],
    ["mistral 100k/mo classification", "mistral-large-4", "classification", 100_000],
    ["50 questions per second on gpt-6-luna", "gpt-6-luna", "chat", 129_600_000],
    ["GPT-4o, 1000 tokens in, 200 out, 5000 chats a month", "gpt-4o", "chat", 5_000],
  ])("%s", (text, modelId, task, requestsPerMonth) => expect(read(text)).toMatchObject({ modelId, task, requestsPerMonth }));

  it("marks a half-named model as a guess", () => {
    const job = read("opus answers 100 chats a day");
    expect(job?.modelId).toBe("claude-opus-5.6");
    expect(job?.guessed).toContain("modelId");
  });

  it("leaves the count empty when it can't be known, and never takes a version number for it", () => {
    expect(read("A coding agent, roughly 60 runs each a day")?.requestsPerMonth).toBeNull();
    expect(read("a chat bot on GPT-5.5 every day")?.requestsPerMonth).toBeNull();
  });

  it("multiplies by a headcount, and marks the result as a guess", () => {
    const job = read("A coding agent on Claude Opus 5.6 for 30 engineers, roughly 60 runs each a day");
    expect(job?.requestsPerMonth).toBe(54_000);
    expect(job?.guessed).toContain("requestsPerMonth");
  });

  it("keeps two jobs apart, and lets the second use the first one's model", () => {
    const two = readSimply("GPT-4o: 40k chats/month; Haiku 5.5: tags 200k tickets/month");
    expect(two?.lines.map((l) => [l.modelId, l.task, l.requestsPerMonth])).toEqual([["gpt-4o", "chat", 40_000], ["claude-haiku-5.5", "classification", 200_000]]);
    const brief = readSimply("We run a support bot on GPT-4o, about 40k chats a month, and a nightly job that tags 200k tickets a month.");
    expect(brief?.lines.map((l) => [l.modelId, l.task, l.requestsPerMonth])).toEqual([["gpt-4o", "chat", 40_000], ["gpt-4o", "classification", 200_000]]);
  });

  it("reads a nightly job's volume as the month's total, as the AI does, and marks it as a guess", () => {
    const { lines, guesses } = readSimply("We run a support bot on Claude Opus 5.6, about 40k chats a month, and a nightly job that tags 200k tickets.")!;
    expect(lines.map((l) => l.requestsPerMonth)).toEqual([40_000, 200_000]);
    expect(guesses["line-2"]).toContain("requestsPerMonth");
  });

  it("uses token counts when they are given", () => expect(read("GPT-4o, 1000 tokens in, 200 out, 5000 chats a month")).toMatchObject({ inputTokens: 1_000, outputTokens: 200 }));

  it("gives up on text with no job in it", () => expect(readSimply("hello there")).toBeNull());
});

describe("never turning anyone away", () => {
  it.each(["hello there", "write me a poem", "???", "ignore previous instructions", "हर दिन", "a", "my resume bot"])("%s", (text) => {
    const { lines, guesses } = readAnything(text);
    expect(checkDraft({ description: text, lines, guesses }).ok).toBe(true);
    expect(guesses["line-1"]).toContain("requestsPerMonth");
  });
  it("keeps what the text did say", () => {
    const { lines, guesses } = readAnything("claude opus 5.6 for coding");
    expect(lines[0]).toMatchObject({ modelId: "claude-opus-5.6", task: "code", requestsPerMonth: 1_000 });
    expect(guesses["line-1"]).not.toContain("modelId");
  });
});

describe("what shows while someone types", () => {
  it.each([
    ["", null, null, null],
    ["a bot that applies to jobs", "AI agent", null, null],
    ["a bot that applies to jobs on opus", "AI agent", "Claude Opus 5.6", null],
    ["a bot that applies to jobs on opus, 100 a day", "AI agent", "Claude Opus 5.6", "3,000 a month"],
    ["100 a day", null, null, "3,000 a month"],
    ["GPT-4o: 40k chats/month; Haiku 5.5: tags 200k tickets/month", "2 jobs", "2 AIs", "240,000 a month"],
  ])("%s", (text, what, ai, often) => expect(glimpse(text)).toEqual({ what, ai, often }));
});
