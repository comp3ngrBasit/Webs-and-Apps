/**
 * Creates a demo account with a complete, published portfolio.
 *   npm run db:seed            → demo@foliocraft.app / Demo12345 at /demo
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as s from "../src/db/schema";
import { DEFAULT_APPEARANCE } from "../src/lib/appearance";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema: s });
  const email = "demo@foliocraft.app";
  await db.delete(s.users).where(eq(s.users.email, email));

  const [u] = await db
    .insert(s.users)
    .values({ email, username: "demo", passwordHash: await bcrypt.hash("Demo12345", 12), emailVerified: new Date() })
    .returning();
  const userId = u.id;

  await db.insert(s.profiles).values({
    userId,
    fullName: "Alex Morgan",
    title: "Product engineer",
    tagline: "I turn rough ideas into fast, accessible products.",
    introduction: "Product engineer with eight years across fintech and climate tech. I work end to end, from user interviews to the database schema.",
    bio: "I started out building internal tools for a logistics company and never stopped caring about the people on the other side of the screen.\n\nToday I lead small teams shipping web products, with a soft spot for design systems and boring, dependable infrastructure.",
    location: "Lisbon, Portugal",
    email: "alex@example.com",
  });
  await db.insert(s.portfolioSettings).values({ userId, draft: DEFAULT_APPEARANCE, published: DEFAULT_APPEARANCE, isPublic: true, publishedAt: new Date() });

  const projects = [
    { title: "Carbon Ledger", slug: "carbon-ledger", category: "Web App", featured: true, summary: "Emissions accounting for mid-size manufacturers, from supplier invoice to audit-ready report.", overview: "A SaaS platform that reads supplier invoices and estimates scope 3 emissions with a full audit trail.", problem: "Sustainability teams spent six weeks every quarter compiling spreadsheets by hand.", solution: "Automatic invoice parsing, emission factors matched per line item, and a reviewer workflow.", results: "Adopted by 40 factories in its first year.", technologies: ["TypeScript", "Next.js", "PostgreSQL"], tools: ["Docker", "Figma"], achievements: ["Reporting time cut from 6 weeks to 2 days", "SOC 2 Type II in five months"], githubUrl: "https://github.com", liveUrl: "https://example.com" },
    { title: "Tide", slug: "tide", category: "Mobile App", featured: true, status: "IN_PROGRESS" as const, summary: "Offline-first field notes for marine biologists working without signal.", technologies: ["React Native", "SQLite"], githubUrl: "https://github.com" },
    { title: "Rent Split", slug: "rent-split", category: "Web App", summary: "A small app that splits shared bills fairly between flatmates.", technologies: ["Svelte"], liveUrl: "https://example.com" },
  ];
  for (const [i, p] of projects.entries())
    await db.insert(s.projects).values({ ...p, userId, position: i, published: true, publishedAt: new Date(), startDate: new Date(2023, i * 3, 1), endDate: p.status ? null : new Date(2024, i * 2, 1) });

  await db.insert(s.skills).values([
    { userId, name: "TypeScript", category: "Programming", level: 5, related: ["Node.js", "React"], position: 0 },
    { userId, name: "PostgreSQL", category: "Engineering", level: 4, position: 1 },
    { userId, name: "System design", category: "Engineering", level: 4, position: 2 },
    { userId, name: "Product discovery", category: "Business", level: 4, position: 3 },
    { userId, name: "Figma", category: "Design", level: 3, position: 4 },
  ]);
  await db.insert(s.experiences).values([
    { userId, company: "Northwind", title: "Senior Product Engineer", startDate: new Date("2022-01-01"), current: true, location: "Remote", description: "Lead engineer on the payments platform.", responsibilities: ["Own the ledger service", "Mentor three engineers"], achievements: ["Cut failed payouts by 72%"], position: 0 },
    { userId, company: "Blue Ocean Labs", title: "Software Engineer", startDate: new Date("2018-03-01"), endDate: new Date("2021-12-01"), description: "Built data pipelines and internal tools.", achievements: ["Shipped three products from zero"], position: 1 },
  ]);
  await db.insert(s.educations).values({ userId, institution: "University of Porto", degree: "MSc", field: "Informatics Engineering", startDate: new Date("2013-09-01"), endDate: new Date("2018-06-01"), achievements: ["Graduated with distinction"] });
  await db.insert(s.certifications).values({ userId, name: "AWS Solutions Architect – Associate", issuer: "Amazon Web Services", issueDate: new Date("2024-04-10"), expirationDate: new Date("2027-04-10"), credentialId: "AWS-DEMO-123", verificationUrl: "https://aws.amazon.com/verification" });
  await db.insert(s.socialLinks).values([
    { userId, platform: "GitHub", url: "https://github.com", position: 0 },
    { userId, platform: "LinkedIn", url: "https://www.linkedin.com", position: 1 },
    { userId, platform: "Website", url: "https://example.com", position: 2 },
  ]);

  await pool.end();
  console.log("Seeded demo account: demo@foliocraft.app / Demo12345 → /demo");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
