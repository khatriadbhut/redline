import { describe, expect, it } from "vitest";
import { addLine, checkDraft, editLine, EMPTY_DRAFT, readDraft, removeLine } from "@/lib/draft";

describe("the bill being edited", () => {
  it("survives being saved and read back", () => {
    const draft = editLine(EMPTY_DRAFT, "line-1", { requestsPerMonth: 40_000, label: "Bot" });
    expect(readDraft(JSON.stringify(draft))).toEqual(draft);
  });

  it.each([null, "", "{", "[]", '{"lines":[]}', '{"description":"","guesses":{},"lines":[{"id":"a","modelId":"gone","task":"chat","quality":"good"}]}', '{"description":"","guesses":{},"lines":[{"id":"a","modelId":"gpt-6.2-sol","task":"chat","quality":"good"}]}'])(
    "ignores a damaged or outdated save: %s",
    (raw) => expect(readDraft(raw)).toBeNull(),
  );

  it("stops calling a field a guess once someone edits it", () => {
    const draft = editLine(EMPTY_DRAFT, "line-1", { inputTokens: 900 });
    expect(draft.guesses["line-1"]).toEqual(["outputTokens"]);
  });

  it("updates guessed tokens when the task changes, and leaves typed ones alone", () => {
    const typed = editLine(EMPTY_DRAFT, "line-1", { inputTokens: 900 });
    const [changed] = editLine(typed, "line-1", { task: "code" }).lines;
    expect(changed).toMatchObject({ inputTokens: 900, outputTokens: 800 });
  });

  it("points at the empty field instead of guessing requests", () => {
    const check = checkDraft(EMPTY_DRAFT);
    expect(check).toMatchObject({ ok: false, errors: { "0.requestsPerMonth": expect.stringContaining("Enter requests per month") } });
  });

  it("gives new lines unused ids, even after one is removed", () => {
    const three = addLine(addLine(EMPTY_DRAFT));
    const ids = addLine(removeLine(three, "line-2")).lines.map((l) => l.id);
    expect(ids).toEqual(["line-1", "line-3", "line-4"]);
  });
});
