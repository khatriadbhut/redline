"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Draft, EMPTY_DRAFT, guessSize } from "@/lib/draft";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/intake/limits";
import { FAILURE_MESSAGES } from "@/lib/intake/messages";
import type { IntakeLine } from "@/lib/intake/schema";
import { readAnything } from "@/lib/intake/simple";
import { EXAMPLES } from "@/lib/sample";
import { updateDraft, useDraft, useReady } from "../useDraft";

type Reply = { ok: true; lines: IntakeLine[] } | { ok: false };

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
    return { ok: false };
  }
}

/** The AI says what the job is. How big an agent's work is comes from measurements, unless the text gave it. */
function toDraft(lines: IntakeLine[], text: string): Pick<Draft, "lines" | "guesses"> {
  const counted = /\b\d+\s+(?:\w+\s+)?(?:calls|steps)\b/i.test(text);
  const read = lines.map(({ line, inferred }) => {
    const plain = { line: { ...line, steps: 1 }, guesses: inferred };
    return line.task === "agentic" && inferred.includes("inputTokens") && !counted ? guessSize(plain.line, inferred) : plain;
  });
  return { lines: read.map((r) => r.line), guesses: Object.fromEntries(read.map((r) => [r.line.id, r.guesses])) };
}

/** One box. The landing page has only that. `full` is its own page, which also offers examples and the form. */
export function Describe({ full = false }: { full?: boolean }) {
  const { description } = useDraft();
  const ready = useReady();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [example, setExample] = useState(0);
  /** The example being typed out, in full, so sending early still sends all of it. */
  const [typed, setTyped] = useState<string | null>(null);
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
    clearInterval(typing.current);
    const text = (typed ?? description).trim();
    if (typed) setDescription(typed);
    setTyped(null);
    if (!text) return setProblem(FAILURE_MESSAGES.empty);
    setBusy(true);
    setProblem(null);
    const reply = await readIt(text);
    if (!here.current) return;
    // The AI may be out of reach, or find no job in the text. Either way the person gets something to check, never a refusal.
    const read = reply.ok && reply.lines.length ? toDraft(reply.lines, text) : readAnything(text);
    updateDraft((d) => ({ ...d, ...read }));
    router.push("/review");
  }

  function startEmpty() {
    updateDraft((d) => ({ ...EMPTY_DRAFT, description: d.description }));
    router.push("/review");
  }

  /** Types the example out, so the dial can be seen filling in. Any key stops it. */
  const typing = useRef<ReturnType<typeof setInterval>>(undefined);

  function tryExample() {
    clearInterval(typing.current);
    const { text } = EXAMPLES[example % EXAMPLES.length];
    setExample(example + 1);
    setProblem(null);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setDescription(text);
    let shown = 0;
    setTyped(text);
    typing.current = setInterval(() => {
      shown += 2;
      setDescription(text.slice(0, shown));
      if (shown < text.length) return;
      clearInterval(typing.current);
      setTyped(null);
    }, 28);
  }
  useEffect(() => () => clearInterval(typing.current), []);

  return (
    <form className="ask" onSubmit={submit}>
      <div className={`ask-box${busy ? " busy" : ""}`}>
        <label className="sr-only" htmlFor="description">What do you use AI for?</label>
        <textarea
          id="description"
          value={description}
          readOnly={busy}
          maxLength={MAX_DESCRIPTION_LENGTH}
          autoFocus={full}
          rows={1}
          placeholder="A support bot on GPT-4o, about 40,000 chats a month"
          onChange={(e) => {
            clearInterval(typing.current);
            setTyped(null);
            setDescription(e.target.value);
          }}
          onKeyDown={(e) => {
            // Enter sends, as in any chat box. Shift and Enter makes a new line, and a word still being composed is left alone.
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }}
        />
        <button className="button orange" disabled={!ready || busy}>{busy ? "Reading it" : "Check my bill"}</button>
      </div>
      <div aria-live="polite">{problem && <p className="problem">{problem}</p>}</div>
      {(full || problem) && (
        <div className="ask-other">
          <button type="button" className="quiet" disabled={!ready || busy} onClick={tryExample}>{example ? "Another example" : "Try an example"}</button>
          <button type="button" className="quiet" disabled={!ready} onClick={startEmpty}>Fill in the numbers myself</button>
        </div>
      )}
    </form>
  );
}
