import { ProjectEditor } from "@/components/dashboard/project-editor";
import { requirePageUser } from "@/lib/auth/session";

export const metadata = { title: "New project" };

export default async function Page() {
  const user = await requirePageUser();
  return <ProjectEditor project={null} username={user.username} />;
}
