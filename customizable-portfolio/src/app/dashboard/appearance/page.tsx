import { notFound } from "next/navigation";
import { AppearanceEditor } from "@/components/dashboard/appearance-editor";
import { requirePageUser } from "@/lib/auth/session";
import { getSettings, loadPortfolio } from "@/lib/portfolio";

export const metadata = { title: "Appearance & Themes" };

export default async function Page() {
  const user = await requirePageUser();
  const [settings, data] = await Promise.all([getSettings(user.id), loadPortfolio(user.username, "preview", user.id)]);
  if (!data || data.hidden) notFound();
  return (
    <AppearanceEditor
      initial={{ isPublic: settings.isPublic, draft: settings.draft, published: settings.published, publishedAt: settings.publishedAt }}
      data={data}
    />
  );
}
