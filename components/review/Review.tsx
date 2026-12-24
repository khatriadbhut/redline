"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { addLine, checkDraft, editLine, removeLine } from "@/lib/draft";
import { MAX_LINES } from "@/lib/workload";
import { updateDraft, useDraft, useReady } from "../useDraft";
import { JobSentence } from "./JobSentence";

const errorsFor = (all: Record<string, string>, index: number) =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith(`${index}.`)).map(([k, v]) => [k.slice(`${index}.`.length), v]));

export function Review() {
  const draft = useDraft();
  const ready = useReady();
  const router = useRouter();
  const [tried, setTried] = useState(false);
  const area = useRef<HTMLDivElement>(null);

  const check = checkDraft(draft);
  const errors = tried && !check.ok ? check.errors : {};
  /** Nothing in the text told us which AI, what for, or how often. */
  const lost = draft.lines.every((l) => (["modelId", "task", "requestsPerMonth"] as const).every((f) => draft.guesses[l.id]?.includes(f)));
  const guessing = draft.lines.some((l) => draft.guesses[l.id]?.length);

  function run() {
    if (check.ok) return router.push("/bill");
    setTried(true);
    // Wait for the messages to appear, then take the person to the first gap.
    requestAnimationFrame(() => area.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  return (
    <div className="step" ref={area}>
      <h1>{lost ? "Help us out" : "Is this right?"}</h1>
      <p className="lede">{lost && "We couldn’t tell much from that, so this is mostly guesses. "}Tap any underlined word to change it.{guessing && <> <span className="guess-key">Orange</span> means we guessed.</>}</p>
      {draft.lines.map((line, i) => (
        <JobSentence
          key={line.id}
          line={line}
          position={i + 1}
          guesses={draft.guesses[line.id] ?? []}
          errors={errorsFor(errors, i)}
          onChange={(change) => updateDraft((d) => editLine(d, line.id, change))}
          onRemove={draft.lines.length > 1 ? () => updateDraft((d) => removeLine(d, line.id)) : undefined}
        />
      ))}
      <p className="small">A token is about three quarters of a word, and AI companies charge by the token. Caching is a discount for text you send again and again. Batch is a discount for work that can wait.</p>
      <div className="go stay">
        <button type="button" className="button" disabled={!ready} onClick={run}>Show my bill</button>
        {draft.lines.length < MAX_LINES && <button type="button" className="quiet" disabled={!ready} onClick={() => updateDraft(addLine)}>Add another job</button>}
      </div>
    </div>
  );
}
