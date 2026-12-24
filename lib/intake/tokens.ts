/** Splits text into the words and numbers a model name is made of: "GPT-6.3 Astra" gives gpt, 6.3 and astra. */
export const tokens = (text: string) => text.toLowerCase().match(/[a-z]+\d[\w.]*|\d+(?:\.\d+)?[a-z]*|[a-z]+/g) ?? [];
