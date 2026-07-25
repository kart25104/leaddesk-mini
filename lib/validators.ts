import { z } from "zod";

export const BUDGET_RANGES = [
  { value: "UNDER_1K", label: "Under $1,000" },
  { value: "ONE_TO_5K", label: "$1,000 – $5,000" },
  { value: "FIVE_TO_20K", label: "$5,000 – $20,000" },
  { value: "OVER_20K", label: "Over $20,000" },
] as const;

const budgetValues = BUDGET_RANGES.map((b) => b.value) as [string, ...string[]];

export const leadSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Enter a valid email"),
  budgetRange: z.enum(budgetValues as [string, ...string[]]),
  message: z.string().min(10, "Tell us a bit more (10+ characters)").max(1000),
});

export type LeadInput = z.infer<typeof leadSchema>;

export const STATUS_OPTIONS = ["NEW", "CONTACTED", "CLOSED"] as const;
