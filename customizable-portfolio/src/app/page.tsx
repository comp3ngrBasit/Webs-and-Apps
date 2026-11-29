import Link from "next/link";
import {
  BarChart3, Eye, FolderKanban, GripVertical, ImagePlus, Link2, Palette, ShieldCheck, Sparkles,
} from "lucide-react";
import { ThemeSplit } from "@/components/marketing/theme-split";
import { SocialIcon } from "@/components/portfolio/social-icon";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme";
import { getCurrentUser } from "@/lib/auth/session";
import { artwork } from "@/lib/sample";

const FEATURES = [
  { icon: FolderKanban, title: "Unlimited projects", body: "Write the story behind each project: problem, solution, process and results, with screenshots and every link that matters." },
  { icon: ImagePlus, title: "Images that just upload", body: "Drag in thumbnails, galleries, your photo and certificates. Files are checked and stored for you." },
  { icon: GripVertical, title: "Order by dragging", body: "Put your strongest work first. Reorder projects, skills, roles and whole sections with a drag." },
  { icon: Palette, title: "Two real themes", body: "Black & Yellow or White & Wood, each with its own type, color and feel. Tune accent, layout and fonts." },
  { icon: Eye, title: "Preview, then publish", body: "Keep projects as drafts and try new looks privately. Visitors only see what you publish." },
  { icon: BarChart3, title: "Know who's looking", body: "See portfolio views over time and how complete your profile is, right from your dashboard." },
];

const SHOWCASE = [
  { name: "Daniel Reyes", role: "Data scientist", theme: "dark", accent: "#8FD3FF", art: artwork(1, ["#141414", "#8FD3FF", "#FFFFFF"]), projects: ["Churn model for a telco", "Open air-quality dataset"], skills: ["Python", "PyTorch", "dbt"], font: "'Space Grotesk Variable'" },
  { name: "Mei Tanaka", role: "Brand designer", theme: "light", accent: "#7A4462", art: artwork(3, ["#F1EDE5", "#7A4462", "#29251F"]), projects: ["Hōjicha tea rebrand", "Museum wayfinding"], skills: ["Identity", "Type", "Print"], font: "'Playfair Display Variable'" },
  { name: "Tomás Silva", role: "Backend engineer", theme: "dark", accent: "#FFD600", art: artwork(0, ["#1C1C1C", "#FFD600", "#FFFFFF"]), projects: ["Payments ledger in Go", "Kafka migration"], skills: ["Go", "Postgres", "AWS"], font: "'Bricolage Grotesque Variable'" },
] as const;

const STEPS = [
  { title: "Create your account", body: "Pick a username. It becomes your link: foliocraft.com/you." },
  { title: "Add your work", body: "Fill in your profile, then add projects, skills, experience, education and certificates." },
  { title: "Choose a look", body: "Pick a theme, layout, accent and typeface. The live preview updates as you click." },
  { title: "Publish and share", body: "One click makes it public. Send the link to recruiters, clients and hiring managers." },
];

export default async function Landing() {
  const user = await getCurrentUser();
  const cta = user ? { href: "/dashboard", label: "Open dashboard" } : { href: "/register", label: "Get started" };

  return (
    <div className="overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 md:px-8">
          <Logo />
          <nav className="ml-6 hidden items-center gap-1 text-sm md:flex" aria-label="Main">
            {[["Features", "#features"], ["Examples", "#showcase"], ["How it works", "#how-it-works"], ["Themes", "#themes"], ["Pricing", "#pricing"]].map(([l, h]) => (
              <a key={h} href={h} className="rounded-sm px-3 py-2 text-muted transition-colors hover:text-fg">{l}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {!user && <Link href="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>}
            <Link href={cta.href} className="btn-primary">{cta.label}</Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative">
          <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]" />
          <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 md:px-8 md:pt-24">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end">
              <h1 className="text-[52px] leading-[0.92] sm:text-[76px] lg:text-[92px] xl:text-[100px]">
                Your Work.
                <br />
                Your Story.
                <br />
                Your Portfolio.
              </h1>
              <div className="lg:pb-3">
                <p className="max-w-md text-lg leading-relaxed text-muted">
                  FolioCraft turns your projects, skills and experience into a polished portfolio site you can update in minutes. No code, no templates to fight, one link to share.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={cta.href} className="btn-primary btn-lg">{cta.label}</Link>
                  <a href="#showcase" className="btn-secondary btn-lg">See examples</a>
                </div>
                <p className="mt-4 text-sm text-muted">Free while in early access.</p>
              </div>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
            <ThemeSplit />
            <p className="mt-3 text-center text-sm text-muted">One portfolio, two themes. Drag the handle to compare.</p>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-16 border-t border-line">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="text-[40px] leading-[1.02] md:text-[52px]">Everything a portfolio needs, nothing it doesn't</h2>
              <p className="mt-5 max-w-sm text-muted">A dashboard built for managing your professional story, and a public site built for the people reading it.</p>
            </div>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f.title} className="border-t border-line py-8">
                  <f.icon size={22} className="text-accent-ink" />
                  <h3 className="mt-4 text-xl">{f.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{f.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Showcase */}
        <section id="showcase" className="scroll-mt-16 border-t border-line bg-bg-2">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="max-w-xl text-[40px] leading-[1.02] md:text-[52px]">Built for every kind of work</h2>
              <p className="max-w-sm text-muted">Engineers, designers, researchers and marketers each get a portfolio that fits their field.</p>
            </div>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {SHOWCASE.map((s, i) => (
                <article key={s.name} data-theme={s.theme} className={`overflow-hidden rounded-xl border border-line bg-bg text-fg shadow-lift ${i === 1 ? "md:translate-y-10" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.art} alt="" className="aspect-[16/10] w-full object-cover" />
                  <div className="p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold" style={{ background: s.accent, color: s.theme === "dark" ? "#0A0A0A" : "#fff" }}>
                        {s.name.split(" ").map((n) => n[0]).join("")}
                      </span>
                      <div>
                        <div className="text-xl leading-tight" style={{ fontFamily: s.font }}>{s.name}</div>
                        <div className="text-sm" style={{ color: s.accent }}>{s.role}</div>
                      </div>
                    </div>
                    <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                      {s.projects.map((p) => <li key={p} className="flex justify-between"><span>{p}</span><span className="text-muted">Case study</span></li>)}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-1.5">{s.skills.map((k) => <span key={k} className="chip">{k}</span>)}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <h2 className="max-w-2xl text-[40px] leading-[1.02] md:text-[52px]">From sign-up to shareable link in an afternoon</h2>
            <ol className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="bg-bg p-7">
                  <span className="font-display text-[56px] leading-none text-accent-ink">{i + 1}</span>
                  <h3 className="mt-6 text-xl">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Themes */}
        <section id="themes" className="scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="max-w-xl text-[40px] leading-[1.02] md:text-[52px]">Two complete design systems</h2>
              <p className="max-w-sm text-muted">Not a color inversion. Each theme has its own typeface, shapes, shadows and accents, and you can switch any time.</p>
            </div>
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              {([
                { t: "dark", name: "Black & Yellow", mood: "Bold, minimal and high-contrast, for work that should feel like the future.", swatches: ["#0A0A0A", "#141414", "#1C1C1C", "#FFD600", "#EAB308", "#A3A3A3"] },
                { t: "light", name: "White & Wood", mood: "Warm, editorial and calm, for work that should feel considered and crafted.", swatches: ["#FAF9F6", "#FFFFFF", "#F1EDE5", "#A67C52", "#C19A6B", "#70543E"] },
              ] as const).map((th) => (
                <div key={th.t} data-theme={th.t} className="overflow-hidden rounded-xl border border-line bg-bg text-fg">
                  <div className="p-8 md:p-10">
                    <div className="text-sm text-muted">{th.t === "dark" ? "Dark theme" : "Light theme"}</div>
                    <h3 className="mt-2 text-[40px] leading-none md:text-[52px]">{th.name}</h3>
                    <p className="mt-4 max-w-sm text-muted">{th.mood}</p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <span className="btn-primary">Primary action</span>
                      <span className="btn-secondary">Secondary</span>
                      <span className="chip-accent">Featured</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-6 border-t border-line">
                    {th.swatches.map((c) => (
                      <div key={c} className="border-r border-line last:border-r-0">
                        <div className="h-16" style={{ background: c }} />
                        <div className="px-2 py-2 text-[11px] tabular-nums text-muted">{c}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-16 border-t border-line bg-bg-2">
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
            <h2 className="text-[40px] leading-[1.02] md:text-[52px]">Simple pricing</h2>
            <p className="mt-4 max-w-md text-muted">Every feature is free during early access. Pro pricing applies when custom domains launch.</p>
            <div className="mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
              <div className="surface p-8">
                <h3 className="text-2xl">Free</h3>
                <div className="mt-4 font-display text-[56px] leading-none">$0</div>
                <ul className="mt-8 space-y-3 text-sm">
                  {["Unlimited projects and images", "Both themes, all layouts and fonts", "Public portfolio and project pages", "View analytics"].map((x) => <li key={x} className="flex gap-3"><Sparkles size={16} className="mt-0.5 shrink-0 text-accent-ink" />{x}</li>)}
                </ul>
                <Link href={cta.href} className="btn-primary mt-8 w-full">{user ? "Open dashboard" : "Start for free"}</Link>
              </div>
              <div className="surface relative p-8 ring-1 ring-accent/50">
                <span className="chip-accent absolute right-6 top-6">Coming soon</span>
                <h3 className="text-2xl">Pro</h3>
                <div className="mt-4 flex items-baseline gap-2"><span className="font-display text-[56px] leading-none">$8</span><span className="text-muted">/ month</span></div>
                <ul className="mt-8 space-y-3 text-sm">
                  {["Everything in Free", "Your own domain", "Remove FolioCraft branding", "Detailed visitor insights"].map((x) => <li key={x} className="flex gap-3"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent-ink" />{x}</li>)}
                </ul>
                <Link href={cta.href} className="btn-secondary mt-8 w-full">Start free, upgrade later</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-line">
          <div className="mx-auto max-w-7xl px-5 py-24 text-center md:px-8">
            <h2 className="mx-auto max-w-3xl text-[44px] leading-[1] md:text-[72px]">Show people what you can do.</h2>
            <Link href={cta.href} className="btn-primary btn-lg mt-10">{user ? "Open dashboard" : "Create your portfolio"}</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:px-8">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted">Portfolios for people whose work speaks for itself.</p>
            <ul className="mt-6 flex gap-2">
              {([["GitHub", "https://github.com"], ["LinkedIn", "https://www.linkedin.com"], ["X", "https://x.com"], ["Instagram", "https://www.instagram.com"]] as const).map(([p, u]) => (
                <li key={p}><a href={u} target="_blank" rel="noreferrer" aria-label={`FolioCraft on ${p}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted hover:border-accent hover:text-accent-ink"><SocialIcon platform={p} size={15} /></a></li>
              ))}
            </ul>
          </div>
          {[
            { h: "Product", l: [["Features", "#features"], ["Themes", "#themes"], ["Pricing", "#pricing"]] },
            { h: "Account", l: user ? [["Dashboard", "/dashboard"], ["Projects", "/dashboard/projects"], ["Appearance", "/dashboard/appearance"]] : [["Create account", "/register"], ["Sign in", "/login"], ["Reset password", "/forgot-password"]] },
            { h: "Learn", l: [["How it works", "#how-it-works"], ["Examples", "#showcase"]] },
          ].map((c) => (
            <div key={c.h}>
              <h3 className="text-sm font-semibold" style={{ fontFamily: "var(--font-body)", letterSpacing: 0 }}>{c.h}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                {c.l.map(([l, h]) => <li key={l}><a href={h} className="hover:text-fg">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-6 text-xs text-muted sm:flex-row md:px-8">
            <span>© {new Date().getFullYear()} FolioCraft</span>
            <span>Your data stays yours. Export or delete it any time.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
