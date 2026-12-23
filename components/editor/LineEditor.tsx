"use client";

import { useId } from "react";
import type { DraftLine } from "@/lib/draft";
import type { IntakeField } from "@/lib/intake/fields";
import { getModel } from "@/lib/pricing/models";
import { QUALITY_LABELS, TASK_LABELS } from "@/lib/workload";
import { CheckField, ChoiceField, ModelField, NumberField, SelectField } from "./Fields";

interface LineEditorProps {
  line: DraftLine;
  position: number;
  guesses: IntakeField[];
  errors: Record<string, string>;
  onChange: (change: Partial<DraftLine>) => void;
  onRemove?: () => void;
}

export function LineEditor({ line, position, guesses, errors, onChange, onRemove }: LineEditorProps) {
  const nameId = useId();
  const state = (field: IntakeField) => ({ guessed: guesses.includes(field), error: errors[field] });
  const skipsThinking = getModel(line.modelId).skipsThinking;

  return (
    <section className="line" aria-label={line.label || `Job ${position}`}>
      <div className="fields thirds">
        <div className="field">
          <div className="label-row">
            <label htmlFor={nameId}>Job</label>
            {/* Beside the one label that never carries an "our guess" tag. */}
            {onRemove && (
              <button type="button" className="linkish" onClick={onRemove}>
                Remove<span className="sr-only"> {line.label || `job ${position}`}</span>
              </button>
            )}
          </div>
          <input id={nameId} value={line.label} maxLength={60} placeholder={`Job ${position}`} onChange={(e) => onChange({ label: e.target.value })} />
        </div>
        <ModelField label="Model today" value={line.modelId} onChange={(modelId) => onChange({ modelId })} {...state("modelId")} />
        <SelectField label="Kind of task" value={line.task} options={TASK_LABELS} onChange={(task) => onChange({ task })} {...state("task")} />
        <ChoiceField label="How good does it have to be?" value={line.quality} options={QUALITY_LABELS} onChange={(quality) => onChange({ quality })} {...state("quality")} />
        <fieldset className="field">
          <legend>Already doing</legend>
          <div className="checks">
            <CheckField label="Prompt caching" checked={line.alreadyCaching} onChange={(alreadyCaching) => onChange({ alreadyCaching })} />
            <CheckField label="Batch API" checked={line.alreadyBatching} onChange={(alreadyBatching) => onChange({ alreadyBatching })} />
          </div>
        </fieldset>
      </div>
      <div className="fields fifths">
        <NumberField label="Requests" help="Per month." placeholder="40,000" value={line.requestsPerMonth} onChange={(requestsPerMonth) => onChange({ requestsPerMonth })} {...state("requestsPerMonth")} />
        <NumberField label="Tokens in" help="Per request: prompt, context and message. 750 words is about 1,000." value={line.inputTokens} onChange={(inputTokens) => onChange({ inputTokens })} {...state("inputTokens")} />
        <NumberField label="Tokens out" help={skipsThinking ? "Per request: the reply." : "Per request: the reply and any thinking tokens you're billed for."} value={line.outputTokens} onChange={(outputTokens) => onChange({ outputTokens })} {...state("outputTokens")} />
        <NumberField label="Repeats, %" help="Share of input that is word for word the same every time, like a system prompt." value={line.prefixPercent} onChange={(prefixPercent) => onChange({ prefixPercent })} {...state("prefixPercent")} />
        <NumberField label="Can wait, %" help="Share of requests that could take up to 24 hours." value={line.deferrablePercent} onChange={(deferrablePercent) => onChange({ deferrablePercent })} {...state("deferrablePercent")} />
      </div>
    </section>
  );
}
