import type { Task } from "../workload";

/**
 * Share of requests assumed easy enough for a model one tier down.
 *
 * RouteLLM (LMSYS, 2024) kept 95% of GPT-4's quality while sending 86% of MT Bench questions, but only
 * 46% of the harder MMLU ones, to a weak model. We start from the hard result (46%), cap every task there, and go lower where
 * a wrong answer is expensive or errors build on each other.
 * https://lmsys.org/blog/2024-07-01-routellm/
 */
export const EASY_SHARE: Record<Task, number> = {
  chat: 0.45,
  classification: 0.45,
  summarisation: 0.4,
  rag: 0.35,
  code: 0.25,
  agentic: 0.15,
};

/**
 * Share of "easy" requests the router gets wrong. They run twice: once on the small model, then again on the main one.
 * Our own cautious guess, because a router that never misjudges would be an invented saving.
 */
export const MISROUTED = 0.1;
