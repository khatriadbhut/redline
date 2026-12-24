import { describe, expect, it } from "vitest";
import { type Draft, EMPTY_DRAFT } from "@/lib/draft";
import { readAnything } from "@/lib/intake/simple";
import { jobLine, otherGuesses, recap } from "@/lib/recap";

const draft = (text: string): Draft => ({ description: text, ...readAnything(text) });

describe("what the check page says it understood", () => {
  it("shows what was said as known, and says what was guessed", () => {
    const job = draft("claude opus 5.6 bot that applies to jobs, 100 a day");
    expect(recap(job)).toEqual({ what: { got: "AI agent", guessed: false }, ai: { got: "Claude Opus 5.6", guessed: false }, often: { got: "3,000 a month", guessed: false } });
    expect(otherGuesses(job)).toBe("about 20 steps each, reading 6,500 words a step, and that it doesn’t need the strongest AI");
  });
  it("marks everything as a guess when the text says nothing", () => {
    const { what, ai, often } = recap(draft("hello"));
    expect([what.guessed, ai.guessed, often.guessed]).toEqual([true, true, true]);
  });
  it("sums up several jobs and can list each one", () => {
    const two = draft("GPT-4o: 40k chats/month; Haiku 5.5: tags 200k tickets/month");
    expect(recap(two)).toMatchObject({ what: { got: "2 jobs" }, ai: { got: "2 AIs" }, often: { got: "240,000 a month" } });
    expect(two.lines.map(jobLine)).toEqual(["Chat bot on GPT-4o, 40,000 a month", "Tagging on Claude Haiku 5.5, 200,000 a month"]);
    expect(otherGuesses(two)).toBe("how much each job reads, and how strong the AI must be");
  });
  it("has nothing to agree to while the count is missing", () => expect(recap(EMPTY_DRAFT).often.got).toBeNull());
  it("stays quiet when nothing else was guessed", () => {
    const { lines } = draft("GPT-4o chat, 100 a day");
    expect(otherGuesses({ description: "", lines, guesses: {} })).toBeNull();
  });
});
