export const FAQ: { question: string; answer: string }[] = [
  {
    question: "How accurate is this?",
    answer:
      "The prices are exact: we copied them from each provider's own page and link to it. The savings are as good as the numbers you put in. Two parts are estimates, and we say so where they appear: how often your prompts hit the cache, and how many thinking tokens a newer model adds.",
  },
  {
    question: "Is my data stored?",
    answer:
      "Your bill stays in this browser until you make a public link or save it with your email. What you type in the text box goes to Google's Gemini API to be turned into numbers, and we don't keep it. We never ask for API keys or prompts.",
  },
  {
    question: "How do you know a cheaper model is good enough?",
    answer:
      "We don't know it for your prompts, only for public benchmarks. Each model gets a tier for each kind of task from a published score, and the score is linked. Treat a suggestion as the first model to test, then try it on 50 of your own requests.",
  },
  {
    question: "Why not send everything to the cheapest model?",
    answer:
      "Because some work needs a better one. If you say a job must stay frontier, we only compare frontier models for it, and we show what routing the easy requests would save without adding it to your total.",
  },
  {
    question: "What does Meterline get out of this?",
    answer:
      "Meterline sells model capacity at 20% below list price to teams that commit to a volume. If your bill is large, we offer you a call. If it's small or already lean, we tell you that.",
  },
];
