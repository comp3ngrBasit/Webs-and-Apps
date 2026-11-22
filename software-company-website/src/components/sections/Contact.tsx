"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail, MapPin, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { budgetRanges, projectTypes } from "@/data/content";
import { contactSchema, fieldErrors, type ContactErrors } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

type Status = "idle" | "submitting" | "success" | "error";

const nextSteps = [
  "We reply within one business day",
  "A free 30-minute discovery call",
  "A clear proposal with scope, timeline & cost",
];

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [serverError, setServerError] = useState("");
  const [count, setCount] = useState(0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      const first = Object.keys(errs)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setServerError("");
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        if (json.fields) setErrors(json.fields);
        throw new Error(json.error || "Something went wrong. Please try again.");
      }
      form.reset();
      setCount(0);
      setStatus("success");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  const clear = (name: keyof ContactErrors) => errors[name] && setErrors((e) => ({ ...e, [name]: undefined }));

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32" aria-labelledby="contact-title">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute bottom-[-20%] left-[-10%] h-[500px] w-[600px] rounded-full bg-blue/15 blur-[140px]" />
        <div className="absolute right-[-10%] top-[10%] h-[400px] w-[500px] rounded-full bg-violet/15 blur-[140px]" />
      </div>

      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <Reveal className="flex flex-col">
          <Eyebrow>Let&apos;s build something</Eyebrow>
          <h2 id="contact-title" className="mt-5 text-4xl font-semibold leading-[1.06] sm:text-5xl lg:text-[3.4rem]">
            Have an idea? <span className="text-gradient">Let&apos;s turn it into reality.</span>
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            Tell us about your project. Whether it&apos;s a rough idea or a detailed spec, we&apos;ll help you find the
            fastest path to working software.
          </p>

          <ol className="mt-10 space-y-4">
            {nextSteps.map((s, i) => (
              <li key={s} className="flex items-center gap-4 text-sm">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong font-mono text-xs text-cyan">
                  {i + 1}
                </span>
                <span className="text-fg/90">{s}</span>
              </li>
            ))}
          </ol>

          <div className="mt-auto space-y-3 pt-12">
            <a href={`mailto:${siteConfig.email}`} className="group flex items-center gap-3 text-sm text-fg hover:text-cyan">
              <span className="grid size-10 place-items-center rounded-xl border border-line bg-white/[0.03]">
                <Mail className="size-4" />
              </span>
              {siteConfig.email}
            </a>
            <p className="flex items-center gap-3 text-sm text-muted">
              <span className="grid size-10 place-items-center rounded-xl border border-line bg-white/[0.03]">
                <MapPin className="size-4" />
              </span>
              {siteConfig.location}
            </p>
            <div className="flex flex-wrap gap-2 pt-3">
              {[
                ["LinkedIn", siteConfig.socials.linkedin],
                ["GitHub", siteConfig.socials.github],
                ["X / Twitter", siteConfig.socials.x],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  {label} <ArrowUpRight className="size-3" />
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="surface ring-gradient relative rounded-3xl p-6 shadow-2xl shadow-black/30 sm:p-10">
            <AnimatePresence mode="wait">
              {status === "success" ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[520px] flex-col items-center justify-center text-center"
                  role="status"
                >
                  <span className="grid size-16 place-items-center rounded-full bg-emerald-400/10 ring-1 ring-emerald-400/30">
                    <CheckCircle2 className="size-8 text-emerald-300" />
                  </span>
                  <h3 className="mt-6 text-2xl font-semibold">Thank you — message received.</h3>
                  <p className="mt-3 max-w-sm text-muted">
                    We&apos;ll review your project details and get back to you within one business day.
                  </p>
                  <Button variant="secondary" className="mt-8" onClick={() => setStatus("idle")}>
                    <span>Send another inquiry</span>
                  </Button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={onSubmit}
                  noValidate
                  className="grid gap-5 sm:grid-cols-2"
                  aria-describedby={serverError ? "form-error" : undefined}
                >
                  <Field label="Name" name="name" error={errors.name} required>
                    <input id="name" name="name" autoComplete="name" className="field" placeholder="Jane Doe"
                      aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined}
                      onChange={() => clear("name")} />
                  </Field>
                  <Field label="Email" name="email" error={errors.email} required>
                    <input id="email" name="email" type="email" autoComplete="email" className="field" placeholder="jane@company.com"
                      aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}
                      onChange={() => clear("email")} />
                  </Field>
                  <Field label="Company" name="company" error={errors.company} optional>
                    <input id="company" name="company" autoComplete="organization" className="field" placeholder="Acme Inc."
                      aria-invalid={!!errors.company} onChange={() => clear("company")} />
                  </Field>
                  <Field label="Project type" name="projectType" error={errors.projectType} required>
                    <Select id="projectType" name="projectType" invalid={!!errors.projectType} onChange={() => clear("projectType")}
                      placeholder="Select a service" options={projectTypes} />
                  </Field>
                  <Field label="Estimated budget" name="budget" error={errors.budget} optional className="sm:col-span-2">
                    <Select id="budget" name="budget" invalid={!!errors.budget} placeholder="Select a range" options={budgetRanges} />
                  </Field>
                  <Field label="Project description" name="message" error={errors.message} required className="sm:col-span-2">
                    <textarea id="message" name="message" rows={5} maxLength={5000} className="field resize-y"
                      placeholder="What are you building, who is it for, and what does success look like?"
                      aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined}
                      onChange={(e) => { setCount(e.target.value.length); clear("message"); }} />
                    <span className="mt-1.5 block text-right text-[11px] text-subtle">{count} / 5000</span>
                  </Field>

                  {/* Honeypot */}
                  <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
                    <label htmlFor="website">Website</label>
                    <input id="website" name="website" tabIndex={-1} autoComplete="off" />
                  </div>

                  {status === "error" && serverError && (
                    <p id="form-error" role="alert" className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200 sm:col-span-2">
                      <AlertCircle className="mt-0.5 size-4 shrink-0" /> {serverError}
                    </p>
                  )}

                  <div className="flex flex-col-reverse items-start gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-relaxed text-subtle">
                      By submitting, you agree to our <a href="/privacy" className="underline underline-offset-2 hover:text-fg">Privacy Policy</a>.
                    </p>
                    <Button type="submit" size="lg" disabled={status === "submitting"} className="w-full sm:w-auto">
                      {status === "submitting" ? (
                        <>
                          <Loader2 className="size-4 animate-spin" /> <span>Sending…</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Inquiry</span> <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                        </>
                      )}
                    </Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Field({
  label, name, error, required, optional, className = "", children,
}: {
  label: string; name: string; error?: string; required?: boolean; optional?: boolean; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-2 flex items-center gap-1.5 text-sm font-medium text-fg/90">
        {label}
        {required && <span className="text-cyan" aria-hidden>*</span>}
        {optional && <span className="text-xs font-normal text-subtle">(optional)</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${name}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1.5 flex items-center gap-1 text-xs text-red-300"
          >
            <AlertCircle className="size-3" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Select({
  id, name, options, placeholder, invalid, onChange,
}: {
  id: string; name: string; options: readonly string[]; placeholder: string; invalid?: boolean; onChange?: () => void;
}) {
  return (
    <div className="relative">
      <select id={id} name={name} defaultValue="" aria-invalid={invalid} onChange={onChange}
        aria-describedby={invalid ? `${name}-error` : undefined}
        className="field appearance-none pr-10 invalid:text-subtle [&:has(option[value='']:checked)]:text-subtle">
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o} className="bg-ink-800 text-fg">
            {o}
          </option>
        ))}
      </select>
      <svg viewBox="0 0 20 20" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden>
        <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
