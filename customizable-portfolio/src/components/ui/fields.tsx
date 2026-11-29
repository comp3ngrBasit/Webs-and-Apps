"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { cx } from "@/lib/format";

type Base = { label: string; error?: string; hint?: string; className?: string; required?: boolean };

export function Field({ label, error, hint, className, required, id, children }: Base & { id: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-accent-ink"> *</span>}
      </label>
      {children}
      {error ? <p className="field-error" id={`${id}-err`}>{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

export function TextField({
  label, error, hint, className, required, value, onChange, type = "text", ...rest
}: Base & { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} className={className} required={required}>
      <input
        id={id}
        type={type}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        required={required}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({
  label, error, hint, className, required, value, onChange, rows = 4, maxLength, ...rest
}: Base & { value: string; onChange: (v: string) => void; rows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} className={className} required={required}>
      <textarea id={id} rows={rows} className="input resize-y" value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} {...rest} />
      {maxLength && <div className="mt-1 text-right text-[11px] text-muted tabular-nums">{value.length}/{maxLength}</div>}
    </Field>
  );
}

export function Select({
  label, error, hint, className, value, onChange, options, required,
}: Base & { value: string; onChange: (v: string) => void; options: readonly (string | { value: string; label: string })[] }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} className={className} required={required}>
      <select id={id} className="input appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat pr-9" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}>
        {options.map((o) => {
          const opt = typeof o === "string" ? { value: o, label: o } : o;
          return <option key={opt.value} value={opt.value}>{opt.label}</option>;
        })}
      </select>
    </Field>
  );
}

/** Free-form list input: type and press Enter or comma to add. */
export function TagInput({
  label, error, hint, className, value, onChange, placeholder = "Type and press Enter", max = 30,
}: Base & { value: string[]; onChange: (v: string[]) => void; placeholder?: string; max?: number }) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    const next = [...value];
    for (const p of parts) if (!next.some((x) => x.toLowerCase() === p.toLowerCase()) && next.length < max) next.push(p);
    onChange(next);
    setDraft("");
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && draft.trim()) {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };
  return (
    <Field id={id} label={label} error={error} hint={hint ?? "Press Enter or comma to add"} className={className}>
      <div className="input flex h-auto min-h-10 flex-wrap items-center gap-1.5 py-1.5 focus-within:border-accent focus-within:shadow-[0_0_0_3px_rgb(var(--c-accent)/0.18)]">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-[4px] bg-card px-2 py-0.5 text-xs text-fg border border-line">
            {t}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} className="text-muted hover:text-fg" aria-label={`Remove ${t}`}>
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={id}
          className="min-w-[8rem] flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70"
          value={draft}
          placeholder={value.length ? "" : placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          onBlur={() => draft.trim() && add(draft)}
        />
      </div>
    </Field>
  );
}

/** Ordered list of sentences (achievements, responsibilities). */
export function ListInput({
  label, value, onChange, placeholder, hint, max = 20,
}: { label: string; value: string[]; onChange: (v: string[]) => void; placeholder?: string; hint?: string; max?: number }) {
  const id = useId();
  const items = value.length ? value : [""];
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  return (
    <div>
      <label htmlFor={`${id}-0`} className="field-label">{label}</label>
      <div className="space-y-2">
        {items.map((v, i) => (
          <div key={i} className="flex gap-2">
            <input
              id={`${id}-${i}`}
              className="input"
              value={v}
              placeholder={placeholder}
              onChange={(e) => set(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (items.length < max) onChange([...items.slice(0, i + 1), "", ...items.slice(i + 1)]);
                  setTimeout(() => document.getElementById(`${id}-${i + 1}`)?.focus(), 0);
                }
              }}
            />
            <button type="button" className="icon-btn shrink-0" aria-label="Remove line" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <button type="button" className="text-xs font-semibold text-accent-ink hover:underline disabled:opacity-50" disabled={items.length >= max} onClick={() => onChange([...items, ""])}>
          Add line
        </button>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
    </div>
  );
}

export function Switch({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-fg cursor-pointer">{label}</label>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors disabled:opacity-50",
          checked ? "bg-accent border-accent" : "bg-bg-2 border-line",
        )}
      >
        <span className={cx("inline-block h-4 w-4 rounded-full shadow transition-transform", checked ? "translate-x-6 bg-on-accent" : "translate-x-1 bg-muted")} />
      </button>
    </div>
  );
}
