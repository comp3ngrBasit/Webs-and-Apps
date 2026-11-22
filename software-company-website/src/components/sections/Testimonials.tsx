import { Quote } from "lucide-react";
import { testimonials } from "@/data/content";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Testimonials() {
  return (
    <section className="relative bg-ink-800/40 py-24 sm:py-32" aria-labelledby="testimonials-title">
      <div className="container-x">
        <SectionHeading
          id="testimonials-title"
          eyebrow="Client voices"
          title="What our clients say"
          description="We're collecting feedback from the teams we work with. Their words will appear here."
        />

        <ul className="mt-16 grid gap-4 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal as="li" key={i} delay={i * 0.08}>
              <figure className="relative flex h-full flex-col rounded-2xl border border-dashed border-line-strong bg-ink-900/50 p-7">
                {t.placeholder && (
                  <span className="absolute right-5 top-5 rounded-full border border-amber-300/25 bg-amber-300/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                    Placeholder
                  </span>
                )}
                <Quote className="size-7 text-blue/60" aria-hidden />
                <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-fg/80">{t.quote}</blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-line pt-5">
                  <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-blue/40 to-violet/40 text-sm font-semibold" aria-hidden>
                    {t.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{t.name}</span>
                    <span className="block text-xs text-subtle">
                      {t.role}, {t.company}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
