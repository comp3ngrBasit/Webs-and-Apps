"use client";

import { BadgeCheck, Briefcase, ExternalLink, GraduationCap, Link2, Sparkles } from "lucide-react";
import type { Certification, Education, Experience, Skill, SocialLink } from "@/db/schema";
import { ListInput, Select, Switch, TagInput, TextArea, TextField } from "@/components/ui/fields";
import { ImageUpload } from "@/components/ui/upload";
import { SocialIcon } from "@/components/portfolio/social-icon";
import { toDay, toMonth } from "@/lib/client";
import { formatMonth, formatRange, hostname } from "@/lib/format";
import { EMPLOYMENT_TYPES, SKILL_CATEGORIES, SOCIAL_PLATFORMS } from "@/lib/validation";
import { CollectionManager, type FormProps } from "./collection";

/* ───────────── Skills ───────────── */

type SkillForm = { name: string; category: string; level: number; related: string[]; icon: string };
const LEVELS = ["", "Beginner", "Familiar", "Proficient", "Advanced", "Expert"];

function SkillFormFields({ value: v, onChange, errors }: FormProps<SkillForm>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Skill name" value={v.name} onChange={(name) => onChange({ ...v, name })} error={errors.name} required placeholder="e.g. TypeScript" className="sm:col-span-2" />
      <Select label="Category" value={v.category} onChange={(category) => onChange({ ...v, category })} options={SKILL_CATEGORIES} />
      <TextField label="Icon (optional)" value={v.icon} onChange={(icon) => onChange({ ...v, icon })} maxLength={4} placeholder="An emoji, e.g. ⚛️" hint="Shown next to the skill name" />
      <div className="sm:col-span-2">
        <span className="field-label">Proficiency: {LEVELS[v.level]}</span>
        <div className="flex gap-1.5" role="radiogroup" aria-label="Proficiency level">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={v.level === n}
              aria-label={LEVELS[n]}
              onClick={() => onChange({ ...v, level: n })}
              className={`h-9 flex-1 rounded-sm border text-xs font-semibold transition-colors ${n <= v.level ? "border-accent bg-accent text-on-accent" : "border-line bg-bg-2 text-muted hover:text-fg"}`}
            >
              {LEVELS[n]}
            </button>
          ))}
        </div>
      </div>
      <TagInput label="Related technologies" value={v.related} onChange={(related) => onChange({ ...v, related })} max={15} className="sm:col-span-2" placeholder="React, Next.js, Node.js" />
    </div>
  );
}

export function SkillsManager({ initial }: { initial: Skill[] }) {
  return (
    <CollectionManager<Skill, SkillForm>
      endpoint="/api/skills"
      initial={initial}
      title="Skills"
      description="What you're good at, grouped by category with a proficiency level."
      noun="Skill"
      icon={Sparkles}
      emptyBody="List the tools and disciplines you want to be hired for. Three or more makes the skills section show on your portfolio."
      blank={{ name: "", category: "Programming", level: 3, related: [], icon: "" }}
      toForm={(s) => ({ name: s.name, category: s.category, level: s.level, related: s.related, icon: s.icon ?? "" })}
      Form={SkillFormFields}
      modalSize="md"
      renderItem={(s) => (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-medium">{s.icon && <span className="mr-1.5">{s.icon}</span>}{s.name}</span>
          <span className="chip">{s.category}</span>
          <span className="flex items-center gap-1" aria-label={`${LEVELS[s.level]} level`}>
            {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-1.5 w-4 rounded-full ${n <= s.level ? "bg-accent" : "bg-line"}`} />)}
            <span className="ml-1.5 text-xs text-muted">{LEVELS[s.level]}</span>
          </span>
        </div>
      )}
    />
  );
}

/* ───────────── Experience ───────────── */

type ExpForm = {
  company: string; title: string; employmentType: string; location: string; startDate: string; endDate: string;
  current: boolean; description: string; responsibilities: string[]; achievements: string[];
};

function ExperienceFormFields({ value: v, onChange, errors }: FormProps<ExpForm>) {
  const set = (p: Partial<ExpForm>) => onChange({ ...v, ...p });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Job title" value={v.title} onChange={(title) => set({ title })} error={errors.title} required />
      <TextField label="Company" value={v.company} onChange={(company) => set({ company })} error={errors.company} required />
      <Select label="Employment type" value={v.employmentType} onChange={(employmentType) => set({ employmentType })} options={EMPLOYMENT_TYPES} />
      <TextField label="Location" value={v.location} onChange={(location) => set({ location })} placeholder="Remote, or city" />
      <TextField label="Start date" type="month" value={v.startDate} onChange={(startDate) => set({ startDate })} error={errors.startDate} required />
      <TextField label="End date" type="month" value={v.current ? "" : v.endDate} onChange={(endDate) => set({ endDate })} error={errors.endDate} disabled={v.current} />
      <div className="sm:col-span-2"><Switch label="I currently work here" checked={v.current} onChange={(current) => set({ current })} /></div>
      <TextArea label="Description" value={v.description} onChange={(description) => set({ description })} rows={3} maxLength={3000} className="sm:col-span-2" />
      <div className="sm:col-span-2"><ListInput label="Responsibilities" value={v.responsibilities} onChange={(responsibilities) => set({ responsibilities })} placeholder="What you owned day to day" /></div>
      <div className="sm:col-span-2"><ListInput label="Achievements" value={v.achievements} onChange={(achievements) => set({ achievements })} placeholder="Outcomes, ideally with numbers" /></div>
    </div>
  );
}

export function ExperienceManager({ initial }: { initial: Experience[] }) {
  return (
    <CollectionManager<Experience, ExpForm>
      endpoint="/api/experience"
      initial={initial}
      title="Experience"
      description="Roles you've held, shown as a timeline on your portfolio."
      noun="Role"
      icon={Briefcase}
      emptyBody="Add your current or most recent role first. Achievements with numbers stand out most."
      blank={{ company: "", title: "", employmentType: "Full-time", location: "", startDate: "", endDate: "", current: false, description: "", responsibilities: [], achievements: [] }}
      toForm={(e) => ({
        company: e.company, title: e.title, employmentType: e.employmentType, location: e.location,
        startDate: toMonth(e.startDate), endDate: toMonth(e.endDate), current: e.current, description: e.description,
        responsibilities: e.responsibilities, achievements: e.achievements,
      })}
      Form={ExperienceFormFields}
      renderItem={(e) => (
        <div>
          <div className="font-medium">{e.title} <span className="text-muted">at</span> {e.company}</div>
          <div className="mt-0.5 text-xs text-muted">{e.employmentType} · {formatRange(e.startDate, e.endDate, e.current)}{e.location && ` · ${e.location}`}</div>
        </div>
      )}
    />
  );
}

/* ───────────── Education ───────────── */

type EduForm = { institution: string; degree: string; field: string; startDate: string; endDate: string; description: string; achievements: string[] };

function EducationFormFields({ value: v, onChange, errors }: FormProps<EduForm>) {
  const set = (p: Partial<EduForm>) => onChange({ ...v, ...p });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Institution" value={v.institution} onChange={(institution) => set({ institution })} error={errors.institution} required className="sm:col-span-2" />
      <TextField label="Degree" value={v.degree} onChange={(degree) => set({ degree })} error={errors.degree} required placeholder="e.g. BSc" />
      <TextField label="Field of study" value={v.field} onChange={(field) => set({ field })} placeholder="e.g. Computer Science" />
      <TextField label="Start date" type="month" value={v.startDate} onChange={(startDate) => set({ startDate })} error={errors.startDate} />
      <TextField label="Graduation date" type="month" value={v.endDate} onChange={(endDate) => set({ endDate })} error={errors.endDate} hint="Expected date is fine" />
      <TextArea label="Description" value={v.description} onChange={(description) => set({ description })} rows={3} maxLength={3000} className="sm:col-span-2" />
      <div className="sm:col-span-2"><ListInput label="Achievements" value={v.achievements} onChange={(achievements) => set({ achievements })} placeholder="Honours, thesis, awards" /></div>
    </div>
  );
}

export function EducationManager({ initial }: { initial: Education[] }) {
  return (
    <CollectionManager<Education, EduForm>
      endpoint="/api/education"
      initial={initial}
      title="Education"
      description="Degrees, diplomas and programmes."
      noun="Education"
      icon={GraduationCap}
      emptyBody="Add a degree, bootcamp or programme. You can include expected graduation dates."
      blank={{ institution: "", degree: "", field: "", startDate: "", endDate: "", description: "", achievements: [] }}
      toForm={(e) => ({ institution: e.institution, degree: e.degree, field: e.field, startDate: toMonth(e.startDate), endDate: toMonth(e.endDate), description: e.description, achievements: e.achievements })}
      Form={EducationFormFields}
      renderItem={(e) => (
        <div>
          <div className="font-medium">{e.degree}{e.field && `, ${e.field}`}</div>
          <div className="mt-0.5 text-xs text-muted">{e.institution}{(e.startDate || e.endDate) && ` · ${formatRange(e.startDate, e.endDate)}`}</div>
        </div>
      )}
    />
  );
}

/* ───────────── Certifications ───────────── */

type CertForm = { name: string; issuer: string; issueDate: string; expirationDate: string; credentialId: string; verificationUrl: string; imageUrl: string | null };

function CertificationFormFields({ value: v, onChange, errors }: FormProps<CertForm>) {
  const set = (p: Partial<CertForm>) => onChange({ ...v, ...p });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Certification name" value={v.name} onChange={(name) => set({ name })} error={errors.name} required className="sm:col-span-2" />
      <TextField label="Issuing organization" value={v.issuer} onChange={(issuer) => set({ issuer })} error={errors.issuer} required className="sm:col-span-2" />
      <TextField label="Issue date" type="date" value={v.issueDate} onChange={(issueDate) => set({ issueDate })} error={errors.issueDate} />
      <TextField label="Expiration date" type="date" value={v.expirationDate} onChange={(expirationDate) => set({ expirationDate })} error={errors.expirationDate} hint="Leave empty if it doesn't expire" />
      <TextField label="Credential ID" value={v.credentialId} onChange={(credentialId) => set({ credentialId })} />
      <TextField label="Verification URL" type="url" value={v.verificationUrl} onChange={(verificationUrl) => set({ verificationUrl })} error={errors.verificationUrl} placeholder="https://" />
      <div className="sm:col-span-2"><ImageUpload label="Certificate image" value={v.imageUrl} onChange={(imageUrl) => set({ imageUrl })} aspect="aspect-[16/10]" /></div>
    </div>
  );
}

export function CertificationsManager({ initial }: { initial: Certification[] }) {
  return (
    <CollectionManager<Certification, CertForm>
      endpoint="/api/certifications"
      initial={initial}
      title="Certifications"
      description="Licences and certificates, with a link so employers can verify them."
      noun="Certification"
      icon={BadgeCheck}
      emptyBody="Add a certificate with its verification link so recruiters can check it in one click."
      blank={{ name: "", issuer: "", issueDate: "", expirationDate: "", credentialId: "", verificationUrl: "", imageUrl: null }}
      toForm={(c) => ({ name: c.name, issuer: c.issuer, issueDate: toDay(c.issueDate), expirationDate: toDay(c.expirationDate), credentialId: c.credentialId, verificationUrl: c.verificationUrl ?? "", imageUrl: c.imageUrl })}
      Form={CertificationFormFields}
      renderItem={(c) => {
        const expired = c.expirationDate && new Date(c.expirationDate) < new Date();
        return (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.imageUrl && <img src={c.imageUrl} alt="" className="hidden h-10 w-14 rounded-sm object-cover sm:block" />}
            <div className="min-w-0">
              <div className="truncate font-medium">{c.name}</div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                <span>{c.issuer}</span>
                {c.issueDate && <span>· Issued {formatMonth(c.issueDate)}</span>}
                {expired && <span className="text-danger">· Expired</span>}
                {c.verificationUrl && <a href={c.verificationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-ink hover:underline">· Verify <ExternalLink size={11} /></a>}
              </div>
            </div>
          </div>
        );
      }}
    />
  );
}

/* ───────────── Social links ───────────── */

type SocialForm = { platform: string; label: string; url: string };

function SocialFormFields({ value: v, onChange, errors }: FormProps<SocialForm>) {
  return (
    <div className="grid gap-4">
      <Select label="Platform" value={v.platform} onChange={(platform) => onChange({ ...v, platform })} options={SOCIAL_PLATFORMS.map((p) => ({ value: p, label: p === "Website" ? "Personal website" : p === "Other" ? "Other / custom" : p }))} />
      <TextField label="Profile URL" type="url" value={v.url} onChange={(url) => onChange({ ...v, url })} error={errors.url} required placeholder="https://" />
      <TextField label="Label (optional)" value={v.label} onChange={(label) => onChange({ ...v, label })} hint="Shown instead of the platform name, e.g. “Newsletter”" />
    </div>
  );
}

export function SocialManager({ initial }: { initial: SocialLink[] }) {
  return (
    <CollectionManager<SocialLink, SocialForm>
      endpoint="/api/social-links"
      initial={initial}
      title="Social Links"
      description="Where people can find you elsewhere. Shown in your portfolio header and footer."
      noun="Link"
      icon={Link2}
      emptyBody="Connect LinkedIn, GitHub, Behance or any other profile."
      blank={{ platform: "LinkedIn", label: "", url: "" }}
      toForm={(s) => ({ platform: s.platform, label: s.label, url: s.url })}
      Form={SocialFormFields}
      modalSize="md"
      renderItem={(s) => (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-line bg-bg-2 text-accent-ink"><SocialIcon platform={s.platform} size={16} /></span>
          <div className="min-w-0">
            <div className="font-medium">{s.label || (s.platform === "Website" ? "Personal website" : s.platform)}</div>
            <a href={s.url} target="_blank" rel="noreferrer" className="block truncate text-xs text-muted hover:text-fg">{hostname(s.url)}{new URL(s.url).pathname.replace(/\/$/, "")}</a>
          </div>
        </div>
      )}
    />
  );
}
