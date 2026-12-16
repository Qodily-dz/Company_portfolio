"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-2xl border border-error/30 bg-error/10 p-6">
        <h1 className="text-lg font-semibold text-foreground">Couldn’t load this proposal</h1>
        <p className="mt-2 text-sm text-muted">The proposal editor hit a temporary error. Your saved versions are unchanged.</p>
        <button type="button" onClick={() => reset()} className="mt-5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">Try again</button>
      </div>
    </main>
  );
}
