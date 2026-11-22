import { Compass, Target, Telescope, Check } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ArchitectureGraphic } from "@/components/graphics/ArchitectureGraphic";

const pillars = [
  {
    icon: Target,
    title: "Our mission",
    text: "Make world-class engineering accessible to every ambitious business — software that genuinely moves the needle.",
  },
  {
    icon: Telescope,
    title: "Our vision",
    text: "A future where every team works alongside intelligent, reliable software that removes busywork and amplifies people.",
  },
  {
    icon: Compass,
    title: "Our philosophy",
    text: "Start from the problem, ship small and often, measure honestly, and leave every codebase better than we found it.",
  },
];

const reasons = [
  "Senior-level engineering across software, AI and cloud",
  "Product thinking — we challenge assumptions, not just write code",
  "Transparent communication with weekly working demos",
  "Security, performance and accessibility built in from day one",
];

export function About() {
  return (
    <section id="about" className="relative py-24 sm:py-32" aria-labelledby="about-title">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
        <Reveal className="order-2 lg:order-1">
          <ArchitectureGraphic />
        </Reveal>

        <div className="order-1 lg:order-2">
          <SectionHeading
            align="left"
            id="about-title"
            eyebrow="About us"
            title={
              <>
                A software partner that <span className="text-gradient">thinks like a product team.</span>
              </>
            }
            description="We are a team of engineers, designers and data specialists who build custom software, AI systems and cloud platforms. We combine deep technical expertise with genuine curiosity about your business — so what we build doesn't just work, it matters."
          />

          <Reveal delay={0.1}>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {reasons.map((r) => (
                <li key={r} className="flex gap-3 text-sm leading-relaxed text-fg/90">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-blue/15">
                    <Check className="size-3 text-blue" strokeWidth={3} />
                  </span>
                  {r}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      <div className="container-x mt-20 grid gap-4 md:grid-cols-3">
        {pillars.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08}>
            <div className="surface ring-gradient group h-full rounded-2xl p-7 transition-transform duration-500 hover:-translate-y-1">
              <p.icon className="size-6 text-cyan" strokeWidth={1.6} />
              <h3 className="mt-5 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
