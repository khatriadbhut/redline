import "server-only";
import type { BillResult } from "../engine/types";
import { dollars, yearlySaving } from "../format";
import type { Lead } from "../lead";

export type EmailStatus = "sent" | "failed" | "off";

function compose(lead: Lead, result: BillResult, url: string) {
  if (lead.kind === "price_alert") {
    return {
      subject: "We'll email you when a price drop changes your bill",
      text: `You asked to hear when prices drop for the models on your bill.\n\nYour bill today is ${dollars(result.currentMonthly)} a month. This is the report we'll check it against:\n${url}\n\nReply to this email to stop.\n\nOverkill, by Meterline`,
    };
  }
  const call = lead.wantsCall ? "\n\nYou asked for a call with Meterline. Someone will reply to this address to find a time." : "";
  return {
    subject: `Your AI bill: ${dollars(result.currentMonthly)} could be ${dollars(result.optimisedMonthly)} a month`,
    text: `Here is the report you saved:\n${url}\n\nToday: ${dollars(result.currentMonthly)} a month\nAfter the changes: ${dollars(result.optimisedMonthly)} a month\nOver a year: ${yearlySaving(result)} less\n\nTest any new model on your own prompts before you switch.${call}\n\nOverkill, by Meterline`,
  };
}

export const sendLeadEmail = (lead: Lead, result: BillResult, url: string) => deliver(lead.email, compose(lead, result, url));

export const sendPriceChange = (to: string, result: BillResult, url: string) =>
  deliver(to, {
    subject: `Prices changed: ${dollars(result.monthlySavings)} a month could come off your AI bill`,
    text: `You asked to hear when prices drop for the models on your bill.\n\nAt today's prices it is ${dollars(result.currentMonthly)} a month and could be ${dollars(result.optimisedMonthly)}.\n\nYour saved report, at the old prices:\n${url}\n\nReply to this email to stop.\n\nOverkill, by Meterline`,
  });

async function deliver(to: string, message: { subject: string; text: string }): Promise<EmailStatus> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return "off";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      signal: AbortSignal.timeout(8_000),
      body: JSON.stringify({ from, to: [to], ...message }),
    });
    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
