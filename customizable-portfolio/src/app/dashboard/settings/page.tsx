import { SettingsForms } from "@/components/dashboard/settings-forms";
import { requirePageUser } from "@/lib/auth/session";
import { appUrl } from "@/lib/email";

export const metadata = { title: "Settings" };

export default async function Page() {
  const user = await requirePageUser();
  return <SettingsForms username={user.username} email={user.email} verified={!!user.emailVerified} appUrl={appUrl()} />;
}
