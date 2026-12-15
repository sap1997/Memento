"use client";

import { Button } from "@/components/ui/Button";

export default function GiftError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="occasion-surface grid min-h-dvh place-items-center px-6 py-16 text-center">
      <div className="max-w-md">
        <h1 className="font-display text-display-lg text-plum-900">This surprise is taking a moment</h1>
        <p className="mt-3 text-ink-muted">Something went wrong while opening it. Please try again.</p>
        <Button onClick={reset} className="mt-8">
          Try again
        </Button>
      </div>
    </main>
  );
}
