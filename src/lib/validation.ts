import { z } from "zod";

const clean = (max: number) => z.string().trim().max(max);

export const enquirySchema = z.object({
  name: clean(120).min(2, "Please enter your name."),
  email: z.email("Please enter a valid email address.").max(200),
  company: clean(160).optional().default(""),
  topic: z.enum(["general", "product", "venture", "partnership", "other"]).default("general"),
  message: clean(4000).min(20, "Please tell us a little more (at least 20 characters)."),
  consent: z.literal("on", { error: "Please confirm you have read the Privacy Policy." }),
});

export const applicationSchema = z.object({
  name: clean(120).min(2, "Please enter your name."),
  email: z.email("Please enter a valid email address.").max(200),
  phone: clean(40).optional().default(""),
  jobId: clean(10).optional().default(""),
  message: clean(3000).optional().default(""),
  consent: z.literal("on", { error: "Please confirm you have read the Privacy Policy." }),
});

export const loginSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(200),
});

export const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters.")
  .max(200)
  .refine((p) => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p), "Use upper-case, lower-case letters and a number.");

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export type FormState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Echo of submitted text values so the form can keep them after a validation error. */
  values?: Record<string, string>;
};
