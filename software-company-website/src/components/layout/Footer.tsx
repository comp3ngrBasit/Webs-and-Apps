import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { siteConfig, navLinks } from "@/config/site";
import { services } from "@/data/services";
import { Logo } from "./Logo";

const socials = [
  { label: "LinkedIn", href: siteConfig.socials.linkedin },
  { label: "GitHub", href: siteConfig.socials.github },
  { label: "X / Twitter", href: siteConfig.socials.x },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-line bg-ink-950">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr_1fr]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-5 text-sm leading-relaxed text-muted">
            We engineer custom software, AI solutions and cloud platforms that help ambitious businesses move faster.
          </p>
          <a
            href={`mailto:${siteConfig.email}`}
            className="mt-6 inline-flex items-center gap-2 text-sm text-fg transition-colors hover:text-cyan"
          >
            <Mail className="size-4" /> {siteConfig.email}
          </a>
        </div>

        <FooterCol title="Company">
          {navLinks.map((l) => (
            <FooterLink key={l.href} href={l.href}>
              {l.label}
            </FooterLink>
          ))}
          <FooterLink href="/#contact">Contact</FooterLink>
        </FooterCol>

        <FooterCol title="Services">
          {services.slice(0, 6).map((s) => (
            <FooterLink key={s.slug} href={`/services/${s.slug}`}>
              {s.title}
            </FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Connect">
          {socials.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg"
              >
                {s.label}
                <ArrowUpRight className="size-3.5 opacity-50 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </a>
            </li>
          ))}
        </FooterCol>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-start justify-between gap-4 py-6 text-xs text-subtle sm:flex-row sm:items-center">
          <p>© {year} {siteConfig.legalName}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-fg">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-fg">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-subtle">{title}</h3>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-muted transition-colors hover:text-fg">
        {children}
      </Link>
    </li>
  );
}
