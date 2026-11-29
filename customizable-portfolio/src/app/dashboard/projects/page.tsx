import { asc, eq } from "drizzle-orm";
import { ProjectsBoard } from "@/components/dashboard/projects-board";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "Projects" };

export default async function Page() {
  const user = await requirePageUser();
  const rows = await db.select().from(projects).where(eq(projects.userId, user.id)).orderBy(asc(projects.position));
  return <ProjectsBoard initial={rows} username={user.username} />;
}
