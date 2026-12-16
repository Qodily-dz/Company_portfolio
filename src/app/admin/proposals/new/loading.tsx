export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 md:px-8" aria-busy="true" aria-live="polite">
      <div className="h-4 w-32 animate-pulse rounded bg-secondary" />
      <div className="h-10 w-2/3 animate-pulse rounded bg-secondary" />
      <div className="h-[620px] animate-pulse rounded-2xl border border-border bg-surface" />
    </main>
  );
}
