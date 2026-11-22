import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/SectionHeading";

export function PageHero({
  eyebrow, title, description, back = { href: "/", label: "Home" }, children,
}: {
  eyebrow: string; title: React.ReactNode; description?: string; back?: { href: string; label: string }; children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pb-16 pt-36 sm:pt-40">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_30%,transparent)]" />
        <div className="absolute -top-40 left-1/3 h-[480px] w-[700px] rounded-full bg-blue/15 blur-[120px]" />
      </div>
      <div className="container-x">
        <Link href={back.href} className="mb-8 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
          <ArrowLeft className="size-4" /> {back.label}
        </Link>
        <div className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
          {description && <p className="mt-6 text-lg leading-relaxed text-muted">{description}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="container-x pb-24">
      <div className="ring-gradient relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue/20 via-ink-700 to-violet/20 px-8 py-14 text-center sm:px-14">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
        <h2 className="relative text-3xl font-semibold sm:text-4xl">Ready to start your project?</h2>
        <p className="relative mx-auto mt-4 max-w-lg text-muted">
          Tell us what you&apos;re building. We&apos;ll respond within one business day with next steps.
        </p>
        <div className="relative mt-8 flex justify-center">
          <ButtonLink href="/#contact" size="lg">
            <span>Let&apos;s Discuss Your Project</span> <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
