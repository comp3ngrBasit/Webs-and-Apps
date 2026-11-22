import { z } from "zod";
import { budgetRanges, projectTypes } from "@/data/content";

/** Shared between the client form and the API route — one source of truth. */
export const contactSchema = z.object({
  name: z.string({ error: "Please enter your full name" }).trim().min(2, "Please enter your full name").max(100, "Name is too long"),
  email: z.string({ error: "Please enter a valid email address" }).trim().toLowerCase().email("Please enter a valid email address").max(200),
  company: z.string().trim().max(120, "Company name is too long").optional().or(z.literal("")),
  projectType: z.enum(projectTypes, { message: "Please select a project type" }),
  budget: z.enum(budgetRanges).optional().or(z.literal("")),
  message: z
    .string({ error: "Please describe your project" })
    .trim()
    .min(20, "Please tell us a little more (at least 20 characters)")
    .max(5000, "Please keep your message under 5,000 characters"),
  /** Honeypot — must stay empty. Bots tend to fill every field. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export function fieldErrors(error: z.ZodError): ContactErrors {
  const out: ContactErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof ContactInput;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
