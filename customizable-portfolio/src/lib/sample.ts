import type { PortfolioData } from "./portfolio";

/** Abstract SVG artwork used as sample project imagery on the marketing site. */
export function artwork(seed: number, palette: [string, string, string]) {
  const [a, b, c] = palette;
  const shapes = [
    `<rect width="800" height="500" fill="${a}"/><circle cx="560" cy="250" r="190" fill="${b}"/><rect x="90" y="120" width="300" height="34" rx="8" fill="${c}" opacity=".9"/><rect x="90" y="176" width="220" height="18" rx="6" fill="${c}" opacity=".45"/><rect x="90" y="300" width="140" height="44" rx="10" fill="${b}"/>`,
    `<rect width="800" height="500" fill="${a}"/><g fill="${b}">${Array.from({ length: 6 }, (_, i) => `<rect x="${70 + i * 115}" y="${330 - ((i * 53) % 210)}" width="70" height="${110 + ((i * 53) % 210)}" rx="8"/>`).join("")}</g><path d="M70 300 C 250 120, 450 380, 730 110" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/>`,
    `<rect width="800" height="500" fill="${a}"/><rect x="250" y="40" width="300" height="420" rx="44" fill="${c}"/><rect x="272" y="80" width="256" height="300" rx="18" fill="${b}"/><circle cx="400" cy="420" r="18" fill="${a}"/><rect x="300" y="120" width="140" height="18" rx="6" fill="${c}"/>`,
    `<rect width="800" height="500" fill="${a}"/><g opacity=".9">${Array.from({ length: 5 }, (_, i) => `<circle cx="${400}" cy="${250}" r="${220 - i * 42}" fill="none" stroke="${i % 2 ? b : c}" stroke-width="14"/>`).join("")}</g>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">${shapes[seed % shapes.length]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const d = (s: string) => new Date(s);
const base = { userId: "sample", createdAt: d("2025-01-01"), updatedAt: d("2025-01-01") };

function project(i: number, p: Partial<PortfolioData["projects"][number]> & { title: string; slug: string }): PortfolioData["projects"][number] {
  return {
    id: `p${i}`, ...base, summary: "", overview: "", objectives: "", problem: "", solution: "", process: "", results: "", category: "",
    technologies: [], tools: [], achievements: [], githubUrl: null, liveUrl: null, externalUrl: null, extraLinks: [], thumbnailUrl: null,
    startDate: null, endDate: null, status: "COMPLETED", featured: false, published: true, publishedAt: d("2025-01-01"), position: i, images: [],
    ...p,
  };
}

export function samplePortfolio(palette: [string, string, string] = ["#1C1C1C", "#FFD600", "#FFFFFF"]): PortfolioData {
  return {
    hidden: false,
    userId: "sample",
    username: "amara",
    isOwner: false,
    isPublic: true,
    appearance: { theme: "dark", layout: "spotlight", projectLayout: "grid", accent: "signal", font: "grotesk", sections: [] },
    profile: {
      id: "pr", userId: "sample", fullName: "Amara Okafor", title: "Product designer & front-end engineer",
      tagline: "I design calm software for busy people.",
      introduction: "Seven years turning messy workflows into tools people enjoy. Currently leading design for patient booking at Clinicly.",
      bio: "I started as a front-end developer, which is why my designs ship. Today I lead product design across research, interaction and design systems.\n\nI'm happiest on small teams solving problems with real stakes: healthcare, money, public services.",
      location: "Lagos, Nigeria", email: "hello@amara.design", phone: "", avatarUrl: null, coverUrl: null, resumeUrl: null, resumeName: null, updatedAt: base.updatedAt,
    },
    projects: [
      project(0, { title: "Clinicly booking", slug: "clinicly", category: "Product design", featured: true, summary: "Cut appointment no-shows by 31% with a booking flow patients finish in under a minute.", technologies: ["Figma", "React", "Design system"], thumbnailUrl: artwork(2, [palette[0], palette[1], palette[2]]) }),
      project(1, { title: "Ledgerly dashboard", slug: "ledgerly", category: "Fintech", summary: "Cash-flow forecasting for small shops, built with owners in three cities.", technologies: ["TypeScript", "D3"], thumbnailUrl: artwork(1, [palette[0], palette[1], palette[2]]) }),
      project(2, { title: "Transit map redesign", slug: "transit", category: "Research", summary: "Wayfinding study and new network map for the Lagos BRT.", technologies: ["Research", "Illustrator"], thumbnailUrl: artwork(3, [palette[0], palette[1], palette[2]]) }),
      project(3, { title: "Kora design system", slug: "kora", category: "Design systems", summary: "Tokens, components and docs shared by four product teams.", technologies: ["Storybook", "Tokens"], thumbnailUrl: artwork(0, [palette[0], palette[1], palette[2]]) }),
    ],
    skills: [
      { id: "s1", userId: "sample", name: "Interaction design", category: "Design", level: 5, related: [], icon: null, position: 0, createdAt: base.createdAt },
      { id: "s2", userId: "sample", name: "User research", category: "Design", level: 4, related: [], icon: null, position: 1, createdAt: base.createdAt },
      { id: "s3", userId: "sample", name: "React & TypeScript", category: "Programming", level: 4, related: [], icon: null, position: 2, createdAt: base.createdAt },
    ],
    experiences: [
      { id: "e1", userId: "sample", company: "Clinicly", title: "Lead Product Designer", employmentType: "Full-time", location: "Lagos", startDate: d("2022-03-01"), endDate: null, current: true, description: "Leading design for booking and patient records.", responsibilities: [], achievements: ["Reduced no-shows by 31%"], position: 0, createdAt: base.createdAt },
    ],
    educations: [],
    certifications: [],
    socialLinks: [
      { id: "l1", userId: "sample", platform: "LinkedIn", label: "", url: "https://linkedin.com", position: 0 },
      { id: "l2", userId: "sample", platform: "Dribbble", label: "", url: "https://dribbble.com", position: 1 },
      { id: "l3", userId: "sample", platform: "GitHub", label: "", url: "https://github.com", position: 2 },
    ],
  };
}
