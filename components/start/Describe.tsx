"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Draft, EMPTY_DRAFT } from "@/lib/draft";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/intake/limits";
import { FAILURE_MESSAGES } from "@/lib/intake/messages";
import type { IntakeLine } from "@/lib/intake/schema";
import { EXAMPLES } from "@/lib/sample";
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

/** One question and one box. Everything else waits for the next screen. */
export function Describe() {
  const { description } = useDraft();
  const ready = useReady();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const setDescription = (text: string) => updateDraft((d) => ({ ...d, description: text }));

  // If someone leaves for the next screen while we're reading, their own numbers win.
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const text = description.trim();
    if (!text) return setProblem(FAILURE_MESSAGES.empty);
    setBusy(true);
    setProblem(null);
    const reply = await readIt(text);
    if (!here.current) return;
    if (!reply.ok) {
      setBusy(false);
      return setProblem(reply.message);
    }
    updateDraft((d) => ({ ...d, ...toDraft(reply.lines) }));
    router.push("/review");
  }

  function startEmpty() {
    updateDraft((d) => ({ ...EMPTY_DRAFT, description: d.description }));
    router.push("/review");
  }

  return (
    <form className="step ask" onSubmit={submit}>
      <h1><label htmlFor="description">What do you use LLMs for?</label></h1>
      <div className={`ask-box${busy ? " busy" : ""}`}>
        <textarea
          id="description"
          value={description}
          readOnly={busy}
          maxLength={MAX_DESCRIPTION_LENGTH}
          autoFocus
          placeholder="About 40,000 support chats a month on GPT-4o, with a long system prompt"
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      {!description && (
        <div className="examples">
          <span>Try one:</span>
          {EXAMPLES.map((e) => <button key={e.label} type="button" className="quiet" onClick={() => setDescription(e.text)}>{e.label}</button>)}
        </div>
      )}
      <div aria-live="polite">{problem && <p className="problem">{problem}</p>}</div>
      <div className="go">
        <button className="button" disabled={!ready || busy}>{busy ? "Reading it" : "Continue"}</button>
        <button type="button" className="quiet" disabled={!ready} onClick={startEmpty}>Fill it in myself</button>
      </div>
    </form>
  );
}
