import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { PreviewBanner } from "@/components/portfolio/preview-banner";
import { PrivateNotice } from "@/components/portfolio/private-notice";
import { getCurrentUser } from "@/lib/auth/session";
import { appUrl } from "@/lib/email";
import { loadPortfolio } from "@/lib/portfolio";
import { trackView } from "@/lib/views";

type Props = { params: Promise<{ username: string }>; searchParams: Promise<{ preview?: string }> };

export const dynamic = "force-dynamic";

async function load({ params, searchParams }: Props) {
  const [{ username }, { preview }, viewer] = await Promise.all([params, searchParams, getCurrentUser()]);
  return loadPortfolio(decodeURIComponent(username), preview === "1" ? "preview" : "public", viewer?.id);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const data = await load(props);
  if (!data || data.hidden) return { title: "Portfolio not found", robots: { index: false } };
  const p = data.profile;
  const name = p?.fullName || data.username;
  const title = p?.title ? `${name} — ${p.title}` : name;
  const description = (p?.introduction || p?.tagline || p?.bio || `${name}'s portfolio`).slice(0, 160);
  const image = p?.coverUrl || p?.avatarUrl;
  const abs = (u: string) => (u.startsWith("http") ? u : `${appUrl()}${u}`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${data.username}` },
    robots: data.isPublic ? undefined : { index: false },
    openGraph: { title, description, type: "profile", url: `/${data.username}`, images: image ? [abs(image)] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}

export default async function PortfolioPage(props: Props) {
  const data = await load(props);
  if (!data) notFound();
  if (data.hidden) return <PrivateNotice username={data.username} />;
  const isPreview = (await props.searchParams).preview === "1";
  if (!isPreview) await trackView(data.userId, `/${data.username}`, data.isOwner);

  const p = data.profile;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: p?.fullName || data.username,
    jobTitle: p?.title || undefined,
    description: p?.introduction || undefined,
    address: p?.location || undefined,
    url: `${appUrl()}/${data.username}`,
    sameAs: data.socialLinks.map((s) => s.url),
  };

  return (
    <>
      {isPreview && <PreviewBanner isPublic={data.isPublic} username={data.username} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PortfolioView
        data={data}
        appearance={data.appearance}
        projectHref={(proj) => `/${data.username}/projects/${proj.slug}${isPreview ? "?preview=1" : ""}`}
      />
    </>
  );
}
