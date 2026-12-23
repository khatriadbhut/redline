import { MAX_DESCRIPTION_LENGTH } from "./prompt";

export type IntakeFailure =
  | "off"
  | "budget"
  | "rate-limited"
  | "timeout"
  | "failed"
  | "invalid"
  | "no-workload"
  | "too-long"
  | "empty";

export const FAILURE_MESSAGES: Record<IntakeFailure, string> = {
  off: "Reading descriptions is switched off right now. Fill in the lines below and the bill works the same.",
  budget: "We've used today's budget for reading descriptions. It resets at midnight UTC. Fill in the lines below and the bill works the same.",
  "rate-limited": "You've sent 10 descriptions this hour, which is the limit. Edit the lines below instead.",
  timeout: "Reading that took too long, so we stopped. Fill in the lines below, or try again.",
  failed: "We couldn't reach the model that reads descriptions. Fill in the lines below, or try again.",
  invalid: "We couldn't turn that into bill lines we trust. Fill in the lines below, or reword it and try again.",
  "no-workload": "We didn't find any LLM usage in that. Say what the job is, which model it uses and how many requests it makes.",
  "too-long": `That's over ${MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters. Shorten it and try again.`,
  empty: "Describe at least one job first.",
};
