"use client";

import { type ReactNode, useState } from "react";
import { count } from "@/lib/format";
import { readNumber } from "@/lib/number";

interface Common {
  /** What a screen reader calls this gap in the sentence. */
  label: string;
  guessed?: boolean;
  error?: string;
}

const gapClass = ({ guessed, error }: Common) => `gap${guessed ? " guessed" : ""}${error ? " missing" : ""}`;
const nameOf = ({ label, guessed, error }: Common) => `${label}${guessed ? ", our guess" : ""}${error ? `. ${error}` : ""}`;

/** Makes a box exactly as wide as its words: hidden text sets the width and the input lies on top of it. */
function Fitted({ text, children, ...common }: Common & { text: string; children: ReactNode }) {
  return (
    <span className={`${gapClass(common)} fitted`}>
      <span aria-hidden="true">{text}</span>
      {children}
    </span>
  );
}

interface NumberGapProps extends Common {
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
}

/** Shows 40,000 once you leave it, and exactly what you typed until then. */
export function NumberGap({ value, onChange, placeholder = "", ...common }: NumberGapProps) {
  // Kept with the number it was read as. If the value changes from outside, what was typed no longer applies.
  const [typed, setTyped] = useState<{ text: string; value: number | null } | null>(null);
  const shown = typed && typed.value === value ? typed.text : value === null ? "" : count(value);

  return (
    <Fitted text={shown || placeholder} {...common}>
      <input
        inputMode="numeric"
        autoComplete="off"
        aria-label={nameOf(common)}
        aria-invalid={Boolean(common.error)}
        placeholder={placeholder}
        value={shown}
        onChange={(e) => {
          const next = readNumber(e.target.value);
          setTyped({ text: e.target.value, value: next });
          onChange(next);
        }}
        onFocus={(e) => e.target.select()}
        onBlur={() => value !== null && setTyped(null)}
      />
    </Fitted>
  );
}

export function TextGap({ value, onChange, placeholder, ...common }: Common & { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <Fitted text={value || placeholder} {...common}>
      <input aria-label={nameOf(common)} placeholder={placeholder} maxLength={60} value={value} onChange={(e) => onChange(e.target.value)} />
    </Fitted>
  );
}

interface ChoiceGapProps<T extends string> extends Common {
  value: T;
  /** The words shown in the sentence for the current value. */
  shown: string;
  groups: { label?: string; options: [T, string][] }[];
  onChange: (value: T) => void;
}

/** A real select laid invisibly over its own words, so it fits the sentence and still opens the device's own menu. */
export function ChoiceGap<T extends string>({ value, shown, groups, onChange, ...common }: ChoiceGapProps<T>) {
  const options = (list: [T, string][]) => list.map(([key, label]) => <option key={key} value={key}>{label}</option>);
  return (
    <span className={`${gapClass(common)} choice`}>
      <span aria-hidden="true">{shown}</span>
      <select value={value} aria-label={nameOf(common)} onChange={(e) => onChange(e.target.value as T)}>
        {groups.map((g) => (g.label ? <optgroup key={g.label} label={g.label}>{options(g.options)}</optgroup> : options(g.options)))}
      </select>
    </span>
  );
}
