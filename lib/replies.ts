import { getModel } from "./pricing/models";

/** One message sent to two models on 24 December 2026. The replies are word for word, and so are the token counts the providers billed. */
export const MESSAGE = "hi i ordered the blue one-piece in a 10 but its way too small, wedding is on the 9th and im kinda panicking. can i swap for a 12??";

export const REPLIES_A_MONTH = 40_000;

const RAW = [
  {
    modelId: "claude-haiku-5.5",
    input: 160,
    output: 135,
    text: "Hi, sorry about the stress, let's get you sorted. Yes, you can exchange it for a size 12 as long as the swimsuit is unworn and within 30 days of purchase. Exchanges ship free, and we'll reserve the 12 for 7 days once your exchange starts, so you have time to get it before the 9th. Could you send me your order number so I can check the 12 is in stock and start the exchange?",
  },
  {
    modelId: "gpt-6.3-astra",
    input: 115,
    output: 84,
    text: "I totally understand the wedding panic! 💙 You can exchange your blue one-piece for a size 12 if it’s unworn and within the 30-day exchange window. Exchanges ship free, and available stock is reserved for 7 days once you start. I’d recommend starting ASAP, as delivery before the 9th isn’t guaranteed.",
  },
];

export interface Reply {
  name: string;
  text: string;
  /** What this reply costs when it is sent 40,000 times. */
  monthly: number;
}

export const replies = (): Reply[] =>
  RAW.map(({ modelId, input, output, text }) => {
    const { name, prices } = getModel(modelId);
    return { name, text, monthly: (REPLIES_A_MONTH * (input * prices.input + output * prices.output)) / 1_000_000 };
  });
