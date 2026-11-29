import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/dashboard/project-editor";
import { requirePageUser } from "@/lib/auth/session";
import { getOwnedProject } from "@/lib/projects";

export const metadata = { title: "Edit project" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const project = await getOwnedProject(user.id, (await params).id);
  if (!project) notFound();
  return <ProjectEditor key={project.updatedAt.toISOString()} project={project} username={user.username} />;
}
