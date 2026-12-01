import { cn } from "@/lib/utils";

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("precision-skeleton border border-border/50", className)}
    />
  );
}

export function WorkGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col border border-border bg-white"
        >
          <SkeletonBlock className="aspect-[16/10] w-full border-0 border-b border-border" />
          <div className="flex flex-1 flex-col gap-4 p-6 md:p-7">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-3 w-16" />
            </div>
            <SkeletonBlock className="h-7 w-2/3" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-4/5" />
            <div className="mt-auto pt-4">
              <SkeletonBlock className="h-3 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SectionListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="border-t border-border-strong">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-6 md:grid-cols-[4rem_minmax(7rem,0.22fr)_minmax(0,1fr)_auto] md:gap-6 md:py-7"
        >
          <SkeletonBlock className="h-3 w-6" />
          <SkeletonBlock className="hidden h-3 w-16 md:block" />
          <SkeletonBlock className="h-5 w-3/4 max-w-md" />
          <SkeletonBlock className="h-4 w-4" />
        </div>
      ))}
    </div>
  );
}
