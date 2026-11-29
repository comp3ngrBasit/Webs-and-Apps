"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Profile } from "@/db/schema";
import { TextArea, TextField } from "@/components/ui/fields";
import { DocumentUpload, ImageUpload } from "@/components/ui/upload";
import { api, ApiError } from "@/lib/client";
import { SaveBar } from "./save-bar";
import { PageHeader } from "./shell";

type Form = Omit<Profile, "id" | "userId" | "updatedAt">;

const pick = (p: Profile | null): Form => ({
  fullName: p?.fullName ?? "", title: p?.title ?? "", tagline: p?.tagline ?? "", bio: p?.bio ?? "",
  introduction: p?.introduction ?? "", location: p?.location ?? "", email: p?.email ?? "", phone: p?.phone ?? "",
  avatarUrl: p?.avatarUrl ?? null, coverUrl: p?.coverUrl ?? null, resumeUrl: p?.resumeUrl ?? null, resumeName: p?.resumeName ?? null,
});

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-8 first:border-t-0 first:pt-0 lg:grid-cols-[240px_1fr]">
      <div>
        <h2 className="text-lg">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function ProfileEditor({ initial }: { initial: Profile | null }) {
  const router = useRouter();
  const [saved, setSaved] = useState(() => pick(initial));
  const [f, setF] = useState(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const dirty = useMemo(() => JSON.stringify(f) !== JSON.stringify(saved), [f, saved]);
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      const { profile } = await api<{ profile: Profile }>("/api/profile", { method: "PUT", body: f });
      const next = pick(profile);
      setSaved(next);
      setF(next);
      toast.success("Profile saved");
      router.refresh();
    } catch (e) {
      if (e instanceof ApiError) {
        setErrors(e.fieldErrors);
        toast.error(e.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="pb-24">
      <PageHeader title="My Portfolio" description="The person behind the work. This appears in your portfolio's header, about and contact sections." />

      <div className="relative mb-16">
        <ImageUpload label="Cover image" value={f.coverUrl} onChange={(coverUrl) => set({ coverUrl })} aspect="aspect-[3/1] min-h-[140px]" hint="Wide image, at least 1600 × 530 px works best." />
        <div className="absolute -bottom-14 left-6 rounded-full bg-bg p-1.5 [&_.field-label]:sr-only">
          <ImageUpload label="Profile photo" value={f.avatarUrl} onChange={(avatarUrl) => set({ avatarUrl })} rounded />
        </div>
      </div>

      <Section title="Identity" description="How you introduce yourself in one glance.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" value={f.fullName} onChange={(fullName) => set({ fullName })} error={errors.fullName} maxLength={80} />
          <TextField label="Professional title" value={f.title} onChange={(title) => set({ title })} error={errors.title} placeholder="e.g. Senior Product Designer" maxLength={100} />
        </div>
        <TextField label="Tagline" value={f.tagline} onChange={(tagline) => set({ tagline })} error={errors.tagline} placeholder="A one-line headline for your hero section" maxLength={160} />
      </Section>

      <Section title="About" description="A short introduction for the hero, and a longer biography for your About section.">
        <TextArea label="Introduction" value={f.introduction} onChange={(introduction) => set({ introduction })} rows={3} maxLength={600} hint="Two or three sentences about what you do and for whom." />
        <TextArea label="Biography" value={f.bio} onChange={(bio) => set({ bio })} rows={7} maxLength={3000} hint="Your background, approach and what you're looking for next. Line breaks are kept." />
      </Section>

      <Section title="Contact" description="Shown in your contact section. Leave a field empty to hide it.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Contact email" type="email" value={f.email} onChange={(email) => set({ email })} error={errors.email} />
          <TextField label="Phone (optional)" type="tel" value={f.phone} onChange={(phone) => set({ phone })} error={errors.phone} />
          <TextField label="Location" value={f.location} onChange={(location) => set({ location })} placeholder="City, Country" className="sm:col-span-2" />
        </div>
      </Section>

      <Section title="Resume" description="Visitors can download it from your portfolio.">
        <DocumentUpload label="Resume / CV" value={f.resumeUrl} name={f.resumeName} onChange={(resumeUrl, resumeName) => set({ resumeUrl, resumeName })} />
      </Section>

      <SaveBar show={dirty} busy={busy} onDiscard={() => { setF(saved); setErrors({}); }} label="Save profile" />
    </form>
  );
}
