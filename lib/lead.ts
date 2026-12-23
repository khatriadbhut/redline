import { z } from "zod";
import { plainText } from "./workload";

export const SPEND_BANDS = ["Under $500", "$500 to $5,000", "$5,000 to $25,000", "$25,000 to $100,000", "Over $100,000"] as const;

const optionalText = plainText()
  .max(100, "Keep this under 100 characters.")
  .optional()
  .transform((v) => v || undefined);

export const leadSchema = z.object({
  kind: z.enum(["report", "price_alert"]),
  slug: z.string().regex(/^[A-Za-z0-9_-]{11}$/, "Save the report first."),
  email: z.email("Enter an email address like name@company.com.").max(254),
  company: optionalText,
  role: optionalText,
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().default(false),
  /** Hidden from people. Bots fill it in. */
  website: z.string().max(200).optional(),
});

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;
