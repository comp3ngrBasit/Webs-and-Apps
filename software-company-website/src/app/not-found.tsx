import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80vh] flex-col items-center justify-center pt-24 text-center">
      <p className="font-mono text-sm text-cyan">404</p>
      <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">This page drifted out of orbit.</h1>
      <p className="mt-4 max-w-md text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <ButtonLink href="/" className="mt-8">
        <span>Back to home</span>
      </ButtonLink>
    </section>
  );
}
