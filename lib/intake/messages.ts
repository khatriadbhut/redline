import { MAX_DESCRIPTION_LENGTH } from "./limits";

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
  off: "Reading descriptions is switched off right now. You can still fill it in yourself.",
  budget: "We've used today's budget for reading descriptions. It resets at midnight UTC. You can still fill it in yourself.",
  "rate-limited": "You've sent 10 descriptions this hour, which is the limit. You can still fill it in yourself.",
  timeout: "Reading that took too long, so we stopped. Try again, or fill it in yourself.",
  failed: "We couldn't reach the model that reads descriptions. Try again, or fill it in yourself.",
  invalid: "We couldn't turn that into numbers we trust. Reword it, or fill it in yourself.",
  "no-workload": "We didn't find any LLM usage in that. Say what the job is, which model it uses and how many requests it makes.",
  "too-long": `That's over ${MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters. Shorten it and try again.`,
  empty: "Describe at least one job first.",
};
