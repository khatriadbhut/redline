import { describe, expect, it } from "vitest";
import { readSimply } from "@/lib/intake/simple";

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
  ])("%s", (text, modelId, task, requestsPerMonth) => expect(read(text)).toMatchObject({ modelId, task, requestsPerMonth }));

  it("marks a half-named model as a guess", () => {
    const job = read("opus answers 100 chats a day");
    expect(job?.modelId).toBe("claude-opus-5.6");
    expect(job?.guessed).toContain("modelId");
  });

  it("leaves the count empty when it can't be known, and never takes a version number for it", () => {
    expect(read("A coding agent for 30 engineers, roughly 60 runs each a day")?.requestsPerMonth).toBeNull();
    expect(read("a chat bot on GPT-5.5 every day")?.requestsPerMonth).toBeNull();
  });

  it("gives up on text with no job in it", () => expect(readSimply("hello there")).toBeNull());
});
