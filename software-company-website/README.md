# Lumenstack — Premium Software Company Website

A production-ready marketing site for a software development company, built with
**Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide**.

> **Built for an Upwork job:** *"I need a web developer to create a professional website for my software business. The site should be clean, modern, and easy to navigate, with clear sections for services, features, and contact information. I'm looking for someone who can build a polished online presence that reflects my business and helps attract potential clients."*

> "Lumenstack" is a placeholder brand. Change the name, email, socials and URL in
> `src/config/site.ts` and they update across the whole site, SEO and structured data.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in values (see below)
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Design system

| Token | Value | Use |
|---|---|---|
| `ink-900` | `#080D19` | Primary background |
| `ink-800` | `#101827` | Secondary background |
| `ink-700` | `#131F30` | Cards |
| `blue` | `#3987FF` | Primary accent / CTAs |
| `violet` | `#865DFF` | Secondary accent |
| `cyan` | `#39D5E8` | Highlights, eyebrows, icons |
| `fg` / `muted` | `#F5F7FC` / `#A0AEC0` | Text |

Typography: **Sora** (headings) + **Inter** (body), self-hosted via Fontsource (no external font requests).
All tokens live in `src/app/globals.css` under `@theme`.

## Structure

```
src/
  app/
    page.tsx               Home (all sections)
    services/[slug]/       8 service detail pages (static)
    work/[slug]/           Project detail pages (static)
    privacy/ terms/        Legal templates
    api/contact/route.ts   Contact form endpoint
    sitemap.ts robots.ts opengraph-image.tsx icon.svg
  components/
    layout/    Navbar, Footer, Logo, PageShell, JsonLd
    sections/  Hero, About, Services, TechStack, Portfolio, WhyUs, Process, Testimonials, Contact
    graphics/  HeroVisual, ArchitectureGraphic, ProjectMockup (custom SVG/CSS, no stock images)
    ui/        Button, Reveal, SectionHeading, Providers
  config/site.ts           Brand, contact, socials, nav
  data/                    services.ts, projects.ts, content.ts (stack, advantages, process, testimonials)
  lib/                     validation (zod), rate-limit, deliver (Resend / Supabase)
supabase/schema.sql        Inquiries table
```

## Editing content

- **Services** → `src/data/services.ts` (each entry also generates its own `/services/<slug>` page).
- **Portfolio** → `src/data/projects.ts`. Current entries are **clearly labelled demo concepts**.
  Add real work by appending an object with `demo: false`.
- **Testimonials** → `src/data/content.ts`. Current entries are **placeholders** — replace with
  real, approved quotes and set `placeholder: false` (the dashed "Placeholder" styling disappears).
- **Legal pages** are templates — have them reviewed before going live.

## Contact form

Client- and server-side validation share one zod schema (`src/lib/validation.ts`).
The API route adds a same-origin check, honeypot spam trap, and per-IP rate limiting
(5 submissions / 10 min). Configure at least one delivery channel:

| Channel | Env vars |
|---|---|
| Email via [Resend](https://resend.com) | `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` |
| Store in Supabase | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (run `supabase/schema.sql` first) |

In development with nothing configured, inquiries are logged to the console.
In production with nothing configured, the API returns 503 and the form asks visitors
to email you directly — so leads are never silently dropped.

For multi-instance/serverless deployments, swap `src/lib/rate-limit.ts` for Upstash Redis or Vercel KV.

## SEO & performance

- Metadata, canonical URLs, Open Graph + Twitter cards, generated OG image
- `sitemap.xml`, `robots.txt`, Organization / WebSite / Service JSON-LD
- All pages statically pre-rendered; graphics are inline SVG/CSS (no image weight)
- Security headers in `next.config.ts`

## Accessibility

Semantic landmarks, skip link, keyboard-navigable menu and tabs, visible focus rings,
labelled form fields with `aria-invalid` / error descriptions, and all animations
respect `prefers-reduced-motion`.

## Deploy

Works out-of-the-box on Vercel (set env vars in the dashboard), or any Node host via
`npm run build && npm start`. Set `NEXT_PUBLIC_SITE_URL` to your real domain.
