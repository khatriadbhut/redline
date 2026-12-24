"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { addLine, checkDraft, editLine, removeLine } from "@/lib/draft";
import { jobLine, otherGuesses, recap } from "@/lib/recap";
import { MAX_LINES } from "@/lib/workload";
import { PartsDial } from "../PartsDial";
import { updateDraft, useDraft, useReady } from "../useDraft";
import { JobSentence } from "./JobSentence";

const errorsFor = (all: Record<string, string>, index: number) =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith(`${index}.`)).map(([k, v]) => [k.slice(`${index}.`.length), v]));

const MOST_LISTED = 3;

/** What we understood, on the dial, with one button. Every number is there to change, behind a tap. */
export function Review() {
  const draft = useDraft();
  const ready = useReady();
  const router = useRouter();
  const [tried, setTried] = useState(false);
  const [opened, setOpened] = useState(false);
  const area = useRef<HTMLDivElement>(null);

  const check = checkDraft(draft);
  const errors = tried && !check.ok ? check.errors : {};
  const { what, ai, often } = recap(draft);
  const lost = what.guessed && ai.guessed && often.guessed;
  const guesses = otherGuesses(draft);
  // With something missing there is nothing to agree to yet, so the numbers are open from the start.
  const editing = opened || !often.got;

  function open() {
    setOpened(true);
    requestAnimationFrame(() => area.current?.scrollIntoView({ block: "start" }));
  }

  function run() {
    if (check.ok) return router.push("/bill");
    setTried(true);
    setOpened(true);
    // Wait for the messages to appear, then take the person to the first gap.
    requestAnimationFrame(() => area.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  function change(next: Parameters<typeof updateDraft>[0]) {
    setOpened(true);
    updateDraft(next);
  }

  return (
    <>
      <section className={`hero asking checking${editing ? " editing" : ""}`}>
        <PartsDial parts={[{ ask: "What it does", ...what }, { ask: "Which AI", ...ai }, { ask: "How often", ...often }]} />
        <div className="hero-words">
          <h1>{often.got ? (lost ? "Mostly guesses. Is this right?" : "Is this right?") : "Tell us the numbers"}</h1>
          {draft.lines.length > 1 && (
            <ul className="job-lines">
              {draft.lines.slice(0, MOST_LISTED).map((l) => <li key={l.id}>{jobLine(l)}</li>)}
              {draft.lines.length > MOST_LISTED && <li>and {draft.lines.length - MOST_LISTED} more</li>}
            </ul>
          )}
          {often.got && guesses && <p>We <b className="key extra">guessed</b> {guesses}.</p>}
          {!editing && (
            <div className="go">
              <button type="button" className="button orange" disabled={!ready} onClick={run}>Show my bill</button>
              <button type="button" className="quiet" disabled={!ready} onClick={open}>Change something</button>
            </div>
          )}
        </div>
      </section>
      {editing && (
        <div className="step edit" ref={area}>
          <p className="lede">Tap any underlined word to change it. <span className="guess-key">Orange</span> means we guessed.</p>
          {draft.lines.map((line, i) => (
            <JobSentence
              key={line.id}
              line={line}
              position={i + 1}
              guesses={draft.guesses[line.id] ?? []}
              errors={errorsFor(errors, i)}
              onChange={(edit) => change((d) => editLine(d, line.id, edit))}
              onRemove={draft.lines.length > 1 ? () => change((d) => removeLine(d, line.id)) : undefined}
            />
          ))}
          <p className="small">A token is about three quarters of a word, and AI companies charge by the token. Caching is a discount for text you send again and again. Batch is a discount for work that can wait.</p>
          <div className="go stay">
            <button type="button" className="button" disabled={!ready} onClick={run}>Show my bill</button>
            {draft.lines.length < MAX_LINES && <button type="button" className="quiet" disabled={!ready} onClick={() => change(addLine)}>Add another job</button>}
          </div>
        </div>
      )}
    </>
  );
}
