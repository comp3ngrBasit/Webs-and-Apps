import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { certifications, educations, experiences, projectImages, projects, skills, socialLinks } from "@/db/schema";
import { requireApiUser, route } from "@/lib/api";
import { getSettings } from "@/lib/portfolio";
import { profiles } from "@/db/schema";

/** Downloads everything the user has stored, as JSON. */
export const GET = route(async () => {
  const user = await requireApiUser();
  const [profile, projectRows, skillRows, expRows, eduRows, certRows, socialRows, settings] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, user.id)).then((r) => r[0] ?? null),
    db.query.projects.findMany({ where: eq(projects.userId, user.id), orderBy: asc(projects.position), with: { images: { orderBy: asc(projectImages.position) } } }),
    db.select().from(skills).where(eq(skills.userId, user.id)).orderBy(asc(skills.position)),
    db.select().from(experiences).where(eq(experiences.userId, user.id)).orderBy(asc(experiences.position)),
    db.select().from(educations).where(eq(educations.userId, user.id)).orderBy(asc(educations.position)),
    db.select().from(certifications).where(eq(certifications.userId, user.id)).orderBy(asc(certifications.position)),
    db.select().from(socialLinks).where(eq(socialLinks.userId, user.id)).orderBy(asc(socialLinks.position)),
    getSettings(user.id),
  ]);
  const body = JSON.stringify(
    { exportedAt: new Date().toISOString(), account: { username: user.username, email: user.email, createdAt: user.createdAt }, profile, projects: projectRows, skills: skillRows, experience: expRows, education: eduRows, certifications: certRows, socialLinks: socialRows, appearance: { draft: settings.draft, published: settings.published, isPublic: settings.isPublic } },
    null,
    2,
  );
  return new Response(body, {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="foliocraft-${user.username}.json"` },
  });
});
