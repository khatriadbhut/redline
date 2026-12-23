"use client";

import type { DraftLine } from "@/lib/draft";
import type { IntakeField } from "@/lib/intake/fields";
import { tokenPrice } from "@/lib/format";
import { getModel, MODELS } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";
import { type Quality, type Task, TASK_LABELS, TASKS } from "@/lib/workload";
import { ChoiceGap, NumberGap, TextGap } from "./Inline";

const TASK_WORDS: Record<Task, string> = {
  chat: "a chat job",
  classification: "a tagging or extraction job",
  summarisation: "a summarising job",
  code: "a coding job",
  rag: "Q&A over documents",
  agentic: "an agent with several steps",
};

const QUALITY_WORDS: Record<Quality, string> = {
  frontier: "must stay frontier",
  good: "only has to be good enough",
  cheapest: "can be the cheapest that works",
};

const MODEL_GROUPS = Object.values(PROVIDERS).map((p) => ({
  label: p.name,
  options: MODELS.filter((m) => m.provider === p.id).map((m): [string, string] => [m.id, `${m.name}  ${tokenPrice(m.prices.input)} in, ${tokenPrice(m.prices.output)} out`]),
}));

const yesNo: { options: ["yes" | "no", string][] }[] = [{ options: [["no", "don't use"], ["yes", "already use"]] }];

interface JobSentenceProps {
  line: DraftLine;
  position: number;
  guesses: IntakeField[];
  errors: Record<string, string>;
  onChange: (change: Partial<DraftLine>) => void;
  onRemove?: () => void;
}

/** One job, written as sentences with gaps. Every field from the brief is here, and none of it looks like a form. */
export function JobSentence({ line, position, guesses, errors, onChange, onRemove }: JobSentenceProps) {
  const state = (field: IntakeField) => ({ guessed: guesses.includes(field), error: errors[field] });
  const name = line.label || `Job ${position}`;
  const problems = [...new Set(Object.values(errors))];

  return (
    <section className="sentence" aria-label={name}>
      <p className="sentence-main">
        <TextGap label="Job name" value={line.label} placeholder={`Job ${position}`} onChange={(label) => onChange({ label })} /> is{" "}
        <ChoiceGap label="Kind of task" value={line.task} shown={TASK_WORDS[line.task]} groups={[{ options: TASKS.map((t): [Task, string] => [t, TASK_LABELS[t]]) }]} onChange={(task) => onChange({ task })} {...state("task")} />{" "}
        on <ChoiceGap label="Model today" value={line.modelId} shown={getModel(line.modelId).name} groups={MODEL_GROUPS} onChange={(modelId) => onChange({ modelId })} {...state("modelId")} />,{" "}
        <NumberGap label="Requests a month" value={line.requestsPerMonth} placeholder="how many" onChange={(requestsPerMonth) => onChange({ requestsPerMonth })} {...state("requestsPerMonth")} /> times a month.
      </p>
      <p className="sentence-more">
        Each time it sends <NumberGap label="Input tokens per request" value={line.inputTokens} placeholder="how many" onChange={(inputTokens) => onChange({ inputTokens })} {...state("inputTokens")} /> tokens and gets{" "}
        <NumberGap label="Output tokens per request, thinking included" value={line.outputTokens} placeholder="how many" onChange={(outputTokens) => onChange({ outputTokens })} {...state("outputTokens")} /> back.{" "}
        <span className="keep"><NumberGap label="Percent of input that is the same every time" value={line.prefixPercent} placeholder="0" onChange={(prefixPercent) => onChange({ prefixPercent })} {...state("prefixPercent")} />%</span> of what it sends never changes, and{" "}
        <span className="keep"><NumberGap label="Percent of requests that can wait 24 hours" value={line.deferrablePercent} placeholder="0" onChange={(deferrablePercent) => onChange({ deferrablePercent })} {...state("deferrablePercent")} />%</span> of it can wait a day.
      </p>
      <p className="sentence-more">
        The model{" "}
        <ChoiceGap label="Quality needed" value={line.quality} shown={QUALITY_WORDS[line.quality]} groups={[{ options: (Object.entries(QUALITY_WORDS) as [Quality, string][]) }]} onChange={(quality) => onChange({ quality })} {...state("quality")} />
        . We <ChoiceGap label="Prompt caching" value={line.alreadyCaching ? "yes" : "no"} shown={line.alreadyCaching ? "already use" : "don't use"} groups={yesNo} onChange={(v) => onChange({ alreadyCaching: v === "yes" })} /> prompt caching, and{" "}
        <ChoiceGap label="Batch API" value={line.alreadyBatching ? "yes" : "no"} shown={line.alreadyBatching ? "already use" : "don't use"} groups={yesNo} onChange={(v) => onChange({ alreadyBatching: v === "yes" })} /> a batch API.
      </p>
      {problems.map((p) => <p key={p} className="problem" role="alert">{p}</p>)}
      {onRemove && <button type="button" className="quiet" onClick={onRemove}>Remove<span className="sr-only"> {name}</span></button>}
    </section>
  );
}
