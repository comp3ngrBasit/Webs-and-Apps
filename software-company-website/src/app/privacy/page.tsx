import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageShell";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" description="Template — review with legal counsel before publishing." />
      <article className="prose-legal container-x max-w-3xl pb-24">
        <p>This policy explains how {siteConfig.legalName} (“we”, “us”) collects and uses personal information when you visit this website or contact us.</p>
        <h2>Information we collect</h2>
        <ul>
          <li>Details you submit through our contact form: name, email, company, project type, budget and message.</li>
          <li>Basic technical data such as browser type, used to protect the form from abuse.</li>
        </ul>
        <h2>How we use it</h2>
        <p>We use your information only to respond to your inquiry, prepare proposals and provide our services. We do not sell your personal data.</p>
        <h2>Storage and retention</h2>
        <p>Inquiries are stored securely with our service providers and retained only as long as necessary for the purposes above, or as required by law.</p>
        <h2>Your rights</h2>
        <p>You may request access to, correction of, or deletion of your personal data at any time by emailing <a className="text-fg underline" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p>
        <h2>Changes</h2>
        <p>We may update this policy from time to time. The latest version will always be available on this page.</p>
      </article>
    </>
  );
}
