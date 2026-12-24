"use client";

import type { DraftLine, GuessedField } from "@/lib/draft";
import { tokenPrice } from "@/lib/format";
import { getModel, MODELS } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";
import { type Quality, type Task, TASK_LABELS, TASKS } from "@/lib/workload";
import { Basis } from "../Basis";
import { ChoiceGap, NumberGap, TextGap } from "./Inline";

const TASK_WORDS: Record<Task, string> = {
  chat: "a chat job",
  classification: "a sorting or tagging job",
  summarisation: "a summarising job",
  code: "a coding job",
  rag: "answering from documents",
  agentic: "an agent with several steps",
};

const QUALITY_WORDS: Record<Quality, string> = {
  frontier: "needs the strongest AI there is",
  good: "just needs to be good",
  cheapest: "can use the cheapest that works",
};

const MODEL_GROUPS = Object.values(PROVIDERS).map((p) => ({
  label: p.name,
  options: MODELS.filter((m) => m.provider === p.id).map((m): [string, string] => [m.id, `${m.name}  ${tokenPrice(m.prices.input)} in, ${tokenPrice(m.prices.output)} out`]),
}));

const yesNo: { options: ["yes" | "no", string][] }[] = [{ options: [["no", "don't use"], ["yes", "already use"]] }];

interface JobSentenceProps {
  line: DraftLine;
  position: number;
  guesses: GuessedField[];
  errors: Record<string, string>;
  onChange: (change: Partial<DraftLine>) => void;
  onRemove?: () => void;
}

/** One job, written as sentences with gaps. Every field from the brief is here, and none of it looks like a form. */
export function JobSentence({ line, position, guesses, errors, onChange, onRemove }: JobSentenceProps) {
  const state = (field: GuessedField) => ({ guessed: guesses.includes(field), error: errors[field] });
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
        {line.task === "agentic" ? (
          <>Each one takes about <NumberGap label="Steps for each task" value={line.steps} placeholder="how many" onChange={(steps) => onChange({ steps })} {...state("steps")} /> steps. Each step reads{" "}</>
        ) : (
          "Each time it reads "
        )}
        <NumberGap label="Input tokens per request" value={line.inputTokens} placeholder="how many" onChange={(inputTokens) => onChange({ inputTokens })} {...state("inputTokens")} /> tokens and writes{" "}
        <NumberGap label="Output tokens per request, thinking included" value={line.outputTokens} placeholder="how many" onChange={(outputTokens) => onChange({ outputTokens })} {...state("outputTokens")} />.{" "}
        <span className="keep"><NumberGap label="Percent of input that is the same every time" value={line.prefixPercent} placeholder="0" onChange={(prefixPercent) => onChange({ prefixPercent })} {...state("prefixPercent")} />%</span> of what it reads is the same every time, and{" "}
        <span className="keep"><NumberGap label="Percent of requests that can wait 24 hours" value={line.deferrablePercent} placeholder="0" onChange={(deferrablePercent) => onChange({ deferrablePercent })} {...state("deferrablePercent")} />%</span> of the work can wait a day.
      </p>
      <p className="sentence-more">
        It{" "}
        <ChoiceGap label="Quality needed" value={line.quality} shown={QUALITY_WORDS[line.quality]} groups={[{ options: (Object.entries(QUALITY_WORDS) as [Quality, string][]) }]} onChange={(quality) => onChange({ quality })} {...state("quality")} />
        . We <ChoiceGap label="Prompt caching" value={line.alreadyCaching ? "yes" : "no"} shown={line.alreadyCaching ? "already use" : "don't use"} groups={yesNo} onChange={(v) => onChange({ alreadyCaching: v === "yes" })} {...state("alreadyCaching")} /> prompt caching, and{" "}
        <ChoiceGap label="Batch API" value={line.alreadyBatching ? "yes" : "no"} shown={line.alreadyBatching ? "already use" : "don't use"} groups={yesNo} onChange={(v) => onChange({ alreadyBatching: v === "yes" })} /> a batch API.
      </p>
      {guesses.includes("inputTokens") && <p className="small"><Basis task={line.task} intro="The size is our guess, from " /></p>}
      {problems.map((p) => <p key={p} className="problem" role="alert">{p}</p>)}
      {onRemove && <button type="button" className="quiet" onClick={onRemove}>Remove<span className="sr-only"> {name}</span></button>}
    </section>
  );
}
