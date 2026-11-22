import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { TechStack } from "@/components/sections/TechStack";
import { Portfolio } from "@/components/sections/Portfolio";
import { WhyUs } from "@/components/sections/WhyUs";
import { Process } from "@/components/sections/Process";
import { Testimonials } from "@/components/sections/Testimonials";
import { Contact } from "@/components/sections/Contact";
import { JsonLd } from "@/components/layout/JsonLd";
import { siteConfig } from "@/config/site";
import { services } from "@/data/services";

export default function HomePage() {
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/icon.svg`,
    email: siteConfig.email,
    description: siteConfig.description,
    sameAs: Object.values(siteConfig.socials),
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.short, url: `${siteConfig.url}/services/${s.slug}` },
    })),
  };
  const siteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
  };

  return (
    <>
      <JsonLd data={[orgSchema, siteSchema]} />
      <Hero />
      <About />
      <Services />
      <TechStack />
      <Portfolio />
      <WhyUs />
      <Process />
      <Testimonials />
      <Contact />
    </>
  );
}
