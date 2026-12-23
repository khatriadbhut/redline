"use client";

import { type FormEvent, useId, useState } from "react";
import { type LeadInput, SPEND_BANDS } from "@/lib/lead";
import type { WorkloadLine } from "@/lib/workload";
import { publishBill, sendLead } from "./actions";

interface LeadFormProps {
  lines: WorkloadLine[];
  kind: LeadInput["kind"];
  offerCall?: boolean;
  button: string;
}

type State = { step: "asking"; message?: string; fields?: Record<string, string>; busy?: boolean } | { step: "done"; email: string; slug: string };

const text = (data: FormData, name: string) => String(data.get(name) ?? "").trim() || undefined;

export function LeadForm({ lines, kind, offerCall, button }: LeadFormProps) {
  const [state, setState] = useState<State>({ step: "asking" });
  const id = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState({ step: "asking", busy: true });

    const report = await publishBill(lines);
    if (!report.ok) return setState({ step: "asking", message: report.message });

    const reply = await sendLead({
      kind,
      slug: report.slug,
      email: text(data, "email") ?? "",
      company: text(data, "company"),
      role: text(data, "role"),
      spendBand: text(data, "spendBand") as LeadInput["spendBand"],
      wantsCall: data.get("wantsCall") === "on",
      website: text(data, "website"),
    });
    if (reply.ok) setState({ step: "done", email: reply.email, slug: report.slug });
    else setState({ step: "asking", message: reply.fields ? undefined : reply.message, fields: reply.fields });
  }

  if (state.step === "done") {
    const link = <a href={`/r/${state.slug}`}>Your report</a>;
    return (
      <p className="message good" role="status">
        {state.email === "sent" ? (
          <>Saved, and the link is on its way to your inbox. {link} is here too.</>
        ) : (
          <>Saved, but the email didn&rsquo;t go out. Keep this link instead: {link}.</>
        )}
      </p>
    );
  }

  const fields = state.fields ?? {};
  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={`${id}-email`}>Work email</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" aria-invalid={Boolean(fields.email)} aria-describedby={fields.email ? `${id}-email-error` : undefined} />
        {fields.email && <p className="error" id={`${id}-email-error`} role="alert">{fields.email}</p>}
      </div>
      <details>
        <summary>Add your company and role (optional)</summary>
        <div>
          <div className="field">
            <label htmlFor={`${id}-company`}>Company</label>
            <input id={`${id}-company`} name="company" autoComplete="organization" maxLength={100} />
          </div>
          <div className="field">
            <label htmlFor={`${id}-role`}>Your role</label>
            <input id={`${id}-role`} name="role" autoComplete="organization-title" maxLength={100} />
          </div>
          <div className="field">
            <label htmlFor={`${id}-band`}>LLM spend a month</label>
            <select id={`${id}-band`} name="spendBand" defaultValue="">
              <option value="">Rather not say</option>
              {SPEND_BANDS.map((band) => <option key={band}>{band}</option>)}
            </select>
          </div>
        </div>
      </details>
      {offerCall && (
        <label className="check">
          <input type="checkbox" name="wantsCall" defaultChecked />
          <span>Set up a 20-minute call with Meterline</span>
        </label>
      )}
      <div className="trap" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p>
        <button className="button" disabled={state.busy}>{state.busy ? "Saving" : button}</button>
      </p>
      {state.message && <p className="message" role="alert">{state.message}</p>}
    </form>
  );
}
