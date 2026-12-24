"use client";

import { type CSSProperties, useState } from "react";
import type { Field as Job } from "@/lib/field";
import { money } from "@/lib/format";
import { Reveal } from "../Reveal";

/** Every model priced for one job. The ones that fail its test fade, and the cheapest that passes turns black. */
export function Field({ jobs }: { jobs: Job[] }) {
  const [picked, setPicked] = useState(0);
  /** The slow introduction plays once. After someone picks a job, changes are quick. */
  const [touched, setTouched] = useState(false);
  const [looking, setLooking] = useState<string | null>(null);
  const job = jobs[picked];
  const most = job.entries[0].monthly;
  const find = (id: string) => job.entries.find((e) => e.id === id)!;
  const [now, pick] = [find(job.now), find(job.pick)];
  const passing = job.entries.filter((e) => e.passes).length;
  const total = job.entries.filter((e) => e.tested).length;
  const shown = looking ? job.entries.find((e) => e.id === looking) : undefined;

  // Drawn in a fixed order so each bar slides to its new place instead of being replaced.
  const bars = job.entries.map((e, place) => ({ ...e, place })).sort((a, b) => a.id.localeCompare(b.id));

  return (
    <section className="prices" aria-labelledby="field-title">
      <div className="prices-top">
        <h2 id="field-title">We price {total}&nbsp;AIs for your job</h2>
        <div className="tabs" role="group" aria-label="Pick a job">
          {jobs.map((j, i) => <button key={j.tab} type="button" aria-pressed={i === picked} onClick={() => { setPicked(i); setTouched(true); setLooking(null); }}>{j.tab}</button>)}
        </div>
      </div>
      <Reveal>
        <div className="prices-bars" data-touched={touched || undefined} aria-hidden="true" style={{ "--count": job.entries.length } as CSSProperties} onPointerLeave={() => setLooking(null)}>
          {bars.map((e) => (
            <span
              key={e.id}
              className={`bar${e.passes ? "" : " fails"}${e.id === job.now ? " now" : ""}${e.id === job.pick ? " pick" : ""}${e.id === looking ? " looking" : ""}${e.place > job.entries.length - 5 ? " late" : ""}`}
              style={{ "--place": e.place, "--height": `${Math.max(0.8, (e.monthly / most) * 100)}%` } as CSSProperties}
              onPointerEnter={(event) => event.pointerType === "mouse" && setLooking(e.id)}
              onClick={() => setLooking(e.id)}
            >
              {(e.id === job.now || e.id === job.pick) && <b><small>{now.id === pick.id ? "Already right" : e.id === job.now ? "Now" : "Enough"}</small>{money(e.monthly)}</b>}
              <i />
            </span>
          ))}
        </div>
      </Reveal>
      <p className="prices-says" aria-live="polite">
        {shown ? (
          <><b>{shown.name}</b> {money(shown.monthly)} a month. {shown.passes ? "Good enough for this job." : shown.tested ? "Not good enough for this job." : "An older AI with no test score."}</>
        ) : now.id === pick.id ? (
          <>{job.job}: <b>{pick.name}</b> is already the right one, at {money(pick.monthly)}.</>
        ) : (
          <>{job.job}: {passing} of {total} are good enough. <b className="key">{pick.name}</b> costs {money(pick.monthly)}, not {money(now.monthly)} on <b className="key extra">{now.name}</b>.</>
        )}
      </p>
      <p className="prices-note">These jobs are examples. “Now” is the full price. Every other bar includes the discounts you could use there.</p>
    </section>
  );
}
