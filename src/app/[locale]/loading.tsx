import { Container } from "@/components/layout";
import { SectionListSkeleton, SkeletonBlock } from "@/components/ui/Skeleton";

export default function LocaleLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="relative overflow-hidden border-b border-border py-20 md:py-28 lg:py-32">
        <div className="precision-hero__grid opacity-60" aria-hidden />
        <Container className="relative z-10" size="xl">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.55fr)] lg:items-end lg:gap-20">
            <div className="space-y-5">
              <SkeletonBlock className="h-3 w-28" />
              <SkeletonBlock className="h-16 w-4/5 max-w-2xl" />
              <SkeletonBlock className="h-16 w-3/5 max-w-xl" />
            </div>
            <div className="space-y-3 border-s-2 border-accent/40 ps-6">
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-5/6" />
              <SkeletonBlock className="h-4 w-2/3" />
            </div>
          </div>
        </Container>
      </div>
      <div className="py-16 md:py-24">
        <Container size="xl">
          <SectionListSkeleton rows={4} />
        </Container>
      </div>
    </div>
  );
}
