import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Toaster } from "sonner";
import { ConfirmProvider } from "@/components/ui/modal";
import { ThemeProvider } from "@/components/ui/theme";
import { getCurrentUser } from "@/lib/auth/session";
import type { ThemeName } from "@/lib/appearance";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: { default: "FolioCraft — Your work. Your story. Your portfolio.", template: "%s · FolioCraft" },
  description: "Build, manage and publish a professional portfolio without writing code. Add projects, skills and experience, pick a theme, and share one link.",
  openGraph: { siteName: "FolioCraft", type: "website" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
    { media: "(prefers-color-scheme: light)", color: "#FAF9F6" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieTheme = (await cookies()).get("fc_theme")?.value;
  const user = await getCurrentUser();
  const theme: ThemeName = cookieTheme === "light" || cookieTheme === "dark" ? cookieTheme : user?.uiTheme === "light" ? "light" : "dark";

  return (
    <html lang="en" data-theme={theme} suppressHydrationWarning>
      <body>
        <ThemeProvider initial={theme} signedIn={!!user}>
          <ConfirmProvider>{children}</ConfirmProvider>
          <Toaster
            position="bottom-right"
            toastOptions={{
              classNames: {
                toast: "!bg-elevated !text-fg !border !border-line !shadow-lift !rounded-md !font-body",
                description: "!text-muted",
                success: "[&_[data-icon]]:!text-success",
                error: "[&_[data-icon]]:!text-danger",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
