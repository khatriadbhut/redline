/** Fields a visitor can state or the model can guess. Kept on its own so the browser doesn't load the model's schema. */
export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "prefixPercent",
  "deferrablePercent",
  "alreadyCaching",
  "alreadyBatching",
] as const;
export type IntakeField = (typeof INTAKE_FIELDS)[number];
