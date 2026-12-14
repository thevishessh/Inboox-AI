"use client";

import { useEffect } from "react";

export default function Error({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-3xl font-bold mb-3">Something went wrong</h1>
      <p className="text-foreground/60 mb-8">This page hit an unexpected error. Your saved work is safe.</p>
      <button
        type="button"
        onClick={() => unstable_retry()}
        className="bg-primary text-accent-ink px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity"
      >
        Try again
      </button>
    </main>
  );
}
