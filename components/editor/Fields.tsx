"use client";

import { type ReactNode, useId, useState } from "react";
import { count, tokenPrice } from "@/lib/format";
import { MODELS } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";

interface Common {
  label: string;
  guessed?: boolean;
  error?: string;
  help?: ReactNode;
}

function Shell({ id, label, guessed, error, help, children }: Common & { id: string; children: ReactNode }) {
  return (
    <div className={`field${guessed ? " guessed" : ""}`}>
      <label htmlFor={id}>
        {label}
        {guessed && <span className="guess">our guess</span>}
      </label>
      {children}
      {help && <p className="help" id={`${id}-help`}>{help}</p>}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

const describedBy = (id: string, { help, error }: Common) =>
  [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

interface NumberFieldProps extends Common {
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
}

/** Reads 40000, 40,000, 1,00,000, 40k or 1.2m. Null when it isn't a number. */
export function readNumber(text: string): number | null {
  const match = /^(\d+\.?\d*|\.\d+)([km])?$/i.exec(text.replace(/[,\s]/g, ""));
  if (!match) return null;
  const scale = { k: 1_000, m: 1_000_000 }[match[2]?.toLowerCase() ?? ""] ?? 1;
  return Math.round(Number(match[1]) * scale);
}

/** Shows 40,000 once you leave the box, and exactly what you typed until then. */
export function NumberField({ value, onChange, placeholder, ...common }: NumberFieldProps) {
  const id = useId();
  // Kept with the number it was read as. If the value changes from outside, what was typed no longer applies.
  const [typed, setTyped] = useState<{ text: string; value: number | null } | null>(null);
  const shown = typed && typed.value === value ? typed.text : value === null ? "" : count(value);

  function type(text: string) {
    const next = readNumber(text);
    setTyped({ text, value: next });
    onChange(next);
  }

  return (
    <Shell id={id} {...common}>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={shown}
        onChange={(e) => type(e.target.value)}
        onBlur={() => value !== null && setTyped(null)}
        aria-invalid={Boolean(common.error)}
        aria-describedby={describedBy(id, common)}
      />
    </Shell>
  );
}

const GROUPS = Object.values(PROVIDERS).map((provider) => ({
  provider,
  current: MODELS.filter((m) => m.provider === provider.id && m.status === "current"),
  legacy: MODELS.filter((m) => m.provider === provider.id && m.status === "legacy"),
}));

export function ModelField({ value, onChange, ...common }: Common & { value: string; onChange: (id: string) => void }) {
  const id = useId();
  return (
    <Shell id={id} {...common}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(common.error)} aria-describedby={describedBy(id, common)}>
        {GROUPS.map(({ provider, current, legacy }) => (
          <optgroup key={provider.id} label={provider.name}>
            {[...current, ...legacy].map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({tokenPrice(m.prices.input)} in, {tokenPrice(m.prices.output)} out){m.status === "legacy" ? ", older" : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </Shell>
  );
}

interface SelectFieldProps<T extends string> extends Common {
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}

export function SelectField<T extends string>({ value, options, onChange, ...common }: SelectFieldProps<T>) {
  const id = useId();
  return (
    <Shell id={id} {...common}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} aria-describedby={describedBy(id, common)}>
        {(Object.entries(options) as [T, string][]).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </Shell>
  );
}

export function ChoiceField<T extends string>({ value, options, onChange, label, guessed }: SelectFieldProps<T>) {
  const name = useId();
  return (
    <fieldset className={`field wide${guessed ? " guessed" : ""}`}>
      <legend>
        {label}
        {guessed && <span className="guess">our guess</span>}
      </legend>
      <div className="choices">
        {(Object.entries(options) as [T, string][]).map(([key, text]) => (
          <label key={key}>
            <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CheckField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
