import { Container } from "@/components/layout";
import { SkeletonBlock, WorkGridSkeleton } from "@/components/ui/Skeleton";

export default function WorkLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border bg-background py-20 md:py-28 lg:py-32">
        <div className="precision-hero__grid" aria-hidden />
        <Container className="relative z-10">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.7fr)] lg:items-end lg:gap-20">
            <div className="space-y-6">
              <SkeletonBlock className="h-4 w-48" />
              <SkeletonBlock className="h-20 w-4/5 max-w-2xl" />
              <SkeletonBlock className="h-20 w-3/5 max-w-xl" />
            </div>
            <div className="space-y-4 border-s-2 border-accent ps-6">
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-4/5" />
            </div>
          </div>
        </Container>
      </section>
      <section className="bg-background pb-24 pt-16 md:pb-32 md:pt-24">
        <Container>
          <WorkGridSkeleton count={3} />
        </Container>
      </section>
    </div>
  );
}
