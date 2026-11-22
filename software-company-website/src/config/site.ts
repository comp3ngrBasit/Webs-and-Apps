/**
 * Central brand & contact configuration.
 * Change the values here and they propagate across the whole site
 * (navigation, footer, SEO metadata, structured data, Open Graph image).
 */
export const siteConfig = {
  name: "Lumenstack",
  legalName: "Lumenstack Technologies",
  tagline: "Software, AI & automation engineered to scale",
  description:
    "Lumenstack is a software development company building custom software, AI & machine learning solutions, AI agents, web applications and cloud platforms for ambitious businesses.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.lumenstack.dev",
  email: "hello@lumenstack.dev",
  location: "Remote-first · Working with clients worldwide",
  socials: {
    linkedin: "https://www.linkedin.com/company/your-company",
    github: "https://github.com/your-company",
    x: "https://x.com/your-company",
  },
  keywords: [
    "software development company",
    "custom software development",
    "AI development",
    "machine learning solutions",
    "AI agents",
    "automation",
    "web application development",
    "data science",
    "cloud and DevOps",
    "computer vision",
  ],
} as const;

export const navLinks = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Expertise", href: "/#expertise" },
  { label: "Work", href: "/#work" },
  { label: "Process", href: "/#process" },
] as const;
