import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageShell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Terms & Conditions", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms & Conditions" description="Template — review with legal counsel before publishing." />
      <article className="prose-legal container-x max-w-3xl pb-24">
        <p>By using this website you agree to these terms. If you do not agree, please do not use the site.</p>
        <h2>Use of this website</h2>
        <p>Content on this site is provided for general information about {siteConfig.legalName} and its services. It may change without notice.</p>
        <h2>Intellectual property</h2>
        <p>All content, design and code on this site are owned by {siteConfig.legalName} unless stated otherwise, and may not be reproduced without permission.</p>
        <h2>Project engagements</h2>
        <p>Any software development engagement is governed by a separate written agreement covering scope, fees, timelines and ownership.</p>
        <h2>Limitation of liability</h2>
        <p>This website is provided “as is”. To the fullest extent permitted by law, we are not liable for any loss arising from its use.</p>
        <h2>Contact</h2>
        <p>Questions about these terms? Email <a className="text-fg underline" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p>
      </article>
    </>
  );
}
