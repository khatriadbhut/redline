"use client";

import { useState } from "react";
import { money } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import type { demoJobs } from "@/lib/sample";
import { Rolled, Struck } from "../Line";

/** Four real sums. The last one saves nothing, on purpose. */
export function Jobs({ jobs }: { jobs: ReturnType<typeof demoJobs> }) {
  const [picked, setPicked] = useState(0);
  const job = jobs[picked];
  const same = job.modelId === job.recommendedModelId;

  return (
    <div className="jobs">
      <div className="tabs" role="group" aria-label="Pick a job">
        {jobs.map((j, i) => (
          <button key={j.tab} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)}>{j.tab}</button>
        ))}
      </div>
      <div className="job-sum" key={job.tab} aria-live="polite">
        <p className="job-what">{job.sentence} on {getModel(job.modelId).name}</p>
        <p className="job-price">
          {same ? <span>{money(job.currentCost)}</span> : <><Struck>{money(job.currentCost)}</Struck> <Rolled>{money(job.optimisedCost)}</Rolled></>}
        </p>
        <p className="job-how">{same ? "Leave it alone. Nothing does the same job for less." : `Move to ${getModel(job.recommendedModelId).name}${job.discounts && `, with ${job.discounts}`}.`}</p>
      </div>
    </div>
  );
}
