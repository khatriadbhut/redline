"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { addLine, checkDraft, type Draft, editLine, EMPTY_DRAFT, removeLine } from "@/lib/draft";
import { SAMPLE_LINES } from "@/lib/sample";
import { MAX_LINES } from "@/lib/workload";
import { updateDraft, useDraft, useReady } from "../useDraft";
import { LineEditor } from "./LineEditor";

function errorsFor(all: Record<string, string>, index: number): Record<string, string> {
  const prefix = `${index}.`;
  return Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]));
}

export function Editor() {
  const draft = useDraft();
  const ready = useReady();
  const router = useRouter();
  const [tried, setTried] = useState(false);
  const section = useRef<HTMLElement>(null);

  const check = checkDraft(draft);
  const errors = tried && !check.ok ? check.errors : {};
  const guessing = draft.lines.some((l) => draft.guesses[l.id]?.length);

  function replace(next: Pick<Draft, "lines" | "guesses">) {
    setTried(false);
    updateDraft((d) => ({ ...d, ...next }));
  }

  function run() {
    if (check.ok) return router.push("/bill");
    setTried(true);
    // Wait for the error messages to appear, then take the person to the first one.
    requestAnimationFrame(() => section.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  return (
    <section className="block" id="lines" ref={section} aria-labelledby="lines-title" tabIndex={-1}>
      <div className="editor-head">
        <h2 id="lines-title">Your bill, line by line</h2>
        <p>
          One line for each job you run.{" "}
          {guessing && <>Dashed boxes are <span style={{ color: "var(--pen)" }}>our guess</span>, so check those first.</>}
        </p>
      </div>
      {draft.lines.map((line, i) => (
        <LineEditor
          key={line.id}
          line={line}
          position={i + 1}
          guesses={draft.guesses[line.id] ?? []}
          errors={errorsFor(errors, i)}
          onChange={(change) => updateDraft((d) => editLine(d, line.id, change))}
          onRemove={draft.lines.length > 1 ? () => updateDraft((d) => removeLine(d, line.id)) : undefined}
        />
      ))}
      <div className="editor-foot">
        <div className="actions">
          <button type="button" className="button plain" disabled={!ready || draft.lines.length >= MAX_LINES} onClick={() => updateDraft(addLine)}>
            Add a job
          </button>
          <button type="button" className="linkish" onClick={() => replace({ lines: SAMPLE_LINES, guesses: {} })}>Use the example bill</button>
          <button type="button" className="linkish" onClick={() => replace(EMPTY_DRAFT)}>Start over</button>
        </div>
        <button type="button" className="button" disabled={!ready} onClick={run}>Mark up my bill</button>
      </div>
      {tried && !check.ok && <p className="message" role="alert" style={{ marginTop: "1rem" }}>Fill in the boxes marked in red, then try again.</p>}
    </section>
  );
}
