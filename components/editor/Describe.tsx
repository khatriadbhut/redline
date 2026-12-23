"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import type { Draft } from "@/lib/draft";
import { FAILURE_MESSAGES } from "@/lib/intake/messages";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/intake/limits";
import type { IntakeLine } from "@/lib/intake/schema";
import { EXAMPLE_DESCRIPTION } from "@/lib/sample";
import { updateDraft, useDraft, useReady } from "../useDraft";

type Reply = { ok: true; lines: IntakeLine[] } | { ok: false; message: string };

async function readIt(description: string): Promise<Reply> {
  try {
    const response = await fetch("/api/intake", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ description }),
      signal: AbortSignal.timeout(16_000),
    });
    return (await response.json()) as Reply;
  } catch {
    return { ok: false, message: FAILURE_MESSAGES.failed };
  }
}

const toDraft = (lines: IntakeLine[]): Pick<Draft, "lines" | "guesses"> => ({
  lines: lines.map((l) => l.line),
  guesses: Object.fromEntries(lines.map((l) => [l.line.id, l.inferred])),
});

function goToLines() {
  const lines = document.getElementById("lines");
  lines?.scrollIntoView();
  lines?.focus({ preventScroll: true });
}

export function Describe() {
  const { description, lines } = useDraft();
  const latestLines = useRef(lines);
  useEffect(() => {
    latestLines.current = lines;
  }, [lines]);
  const ready = useReady();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ good: boolean; text: string } | null>(null);
  const setDescription = (text: string) => updateDraft((d) => ({ ...d, description: text }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const text = description.trim();
    if (!text) return setNote({ good: false, text: FAILURE_MESSAGES.empty });
    setBusy(true);
    setNote(null);
    const before = latestLines.current;
    const reply = await readIt(text);
    setBusy(false);
    if (!reply.ok) return setNote({ good: false, text: reply.message });

    if (latestLines.current !== before) {
      return setNote({ good: false, text: "You changed the lines while we were reading, so we kept yours. Press the button again to replace them." });
    }
    updateDraft((d) => ({ ...d, ...toDraft(reply.lines) }));
    setNote({ good: true, text: `We read ${reply.lines.length === 1 ? "1 job" : `${reply.lines.length} jobs`}. Check the numbers below, then mark up the bill.` });
    requestAnimationFrame(goToLines);
  }

  return (
    <form className="describe" onSubmit={submit}>
      <label htmlFor="description">What do you use LLMs for?</label>
      <textarea
        id="description"
        value={description}
        maxLength={MAX_DESCRIPTION_LENGTH}
        placeholder={`For example: ${EXAMPLE_DESCRIPTION}`}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="actions">
        <button className="button" disabled={!ready || busy}>{busy ? "Reading it" : "Turn this into a bill"}</button>
        <a href="#lines">or fill it in yourself</a>
      </div>
      <p className="hint">
        An AI model turns this text into numbers you can edit. It doesn&rsquo;t do any of the maths.{" "}
        {!description && (
          <button type="button" className="linkish" onClick={() => setDescription(EXAMPLE_DESCRIPTION)}>Try the example</button>
        )}
      </p>
      <div aria-live="polite">{note && <p className={`message${note.good ? " good" : ""}`}>{note.text}</p>}</div>
    </form>
  );
}
