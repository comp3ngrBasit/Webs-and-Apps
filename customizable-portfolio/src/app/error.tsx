"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="max-w-md">
        <h1 className="text-3xl">Something went wrong</h1>
        <p className="mt-3 text-muted">The page couldn't load. Your data is safe. Try again, and if it keeps happening, refresh the page.</p>
        <button onClick={reset} className="btn-primary mt-6">Try again</button>
      </div>
    </div>
  );
}
