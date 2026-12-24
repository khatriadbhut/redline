"use client";

import { type CSSProperties, useState } from "react";
import { count, money } from "@/lib/format";
import { MESSAGE, REPLIES_A_MONTH, type Reply } from "@/lib/replies";
import { Reveal } from "../Reveal";

/** Each word waits its turn, so both replies appear to be written at once. The words are always in the page. */
const Typed = ({ text }: { text: string }) => text.split(" ").map((word, i) => <span key={i} className="word" style={{ "--i": i } as CSSProperties}>{word} </span>);

/** Two real replies to one customer. Guess which costs more, then see. */
export function Quiz({ replies }: { replies: Reply[] }) {
  const [guess, setGuess] = useState<number | null>(null);
  const costs = replies.map((r) => r.monthly);
  const dear = costs.indexOf(Math.max(...costs));
  const times = Math.round(Math.max(...costs) / Math.min(...costs));
  const done = guess !== null;

  return (
    <section className="quiz" data-done={done || undefined} aria-labelledby="quiz-title">
      <h2 id="quiz-title" aria-live="polite">
        {!done ? `One of these costs ${times} times more` : guess === dear ? `Right. It costs ${times} times more` : `It’s the other one, by ${times} times`}
      </h2>
      <Reveal>
        <p className="quiz-message"><span className="sr-only">A customer writes: </span>{MESSAGE}</p>
        <div className="quiz-replies">
          {replies.map((r, i) => (
            <div key={r.name} className={`reply${done ? (i === dear ? " dear" : " enough") : ""}`}>
              <p><Typed text={r.text} /></p>
              {done ? (
                <p className="reply-price"><span>{r.name}</span><b>{money(r.monthly)}</b></p>
              ) : (
                <button type="button" className="button" onClick={() => setGuess(i)}>This one<span className="sr-only">, reply {i + 1}, costs more</span></button>
              )}
            </div>
          ))}
        </div>
      </Reveal>
      <p className="small">{done ? `For ${count(REPLIES_A_MONTH)} replies a month.` : "Two real AI replies to the same customer."}</p>
    </section>
  );
}
