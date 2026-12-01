"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { locales } from "@/lib/i18n/config";
import { SectionListSkeleton, SkeletonBlock } from "@/components/ui/Skeleton";

const EASE = [0.16, 1, 0.3, 1] as const;

function isLandingPath(pathname: string) {
  return (
    pathname === "/" ||
    (locales as readonly string[]).some((l) => pathname === `/${l}`)
  );
}

/**
 * Creative architectural logo reveal for the landing page, and clean
 * skeleton-based transitions for all inner pages.
 */
export function PageTransitionLoader({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const isHome = isLandingPath(pathname);

  const [homeSplash, setHomeSplash] = useState(isHome);
  const [routeSkeleton, setRouteSkeleton] = useState(false);
  const [progress, setProgress] = useState(0);
  const firstMountRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Creative logo loader on landing page open / navigation to landing page
  useEffect(() => {
    if (!isHome) {
      const t = setTimeout(() => setHomeSplash(false), 0);
      return () => clearTimeout(t);
    }

    if (reduced) {
      const t = setTimeout(() => setHomeSplash(false), 0);
      return () => clearTimeout(t);
    }

    const start = setTimeout(() => {
      setHomeSplash(true);
      setProgress(0);
    }, 0);

    const step1 = setTimeout(() => setProgress(38), 110);
    const step2 = setTimeout(() => setProgress(76), 340);
    const step3 = setTimeout(() => setProgress(100), 620);
    const done = setTimeout(() => setHomeSplash(false), 900);

    return () => {
      clearTimeout(start);
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(step3);
      clearTimeout(done);
    };
  }, [isHome, pathname, reduced]);

  // Skeleton transition on inner-page route switches
  useEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }
    if (isHome || reduced) return;

    const start = setTimeout(() => setRouteSkeleton(true), 0);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setRouteSkeleton(false);
    }, 320);

    return () => {
      clearTimeout(start);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [pathname, isHome, reduced]);

  return (
    <>
      <AnimatePresence mode="wait">
        {homeSplash && (
          <motion.div
            key="landing-logo-loader"
            aria-label="Loading Qodily"
            initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{
              clipPath: "inset(0% 0% 100% 0%)",
              transition: { duration: reduced ? 0 : 0.55, ease: EASE },
            }}
            className="fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden bg-background"
          >
            <div className="precision-hero__grid opacity-80" aria-hidden />

            {/* Top architectural progress hairline */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduced ? 0 : 0.8, ease: EASE }}
              className="fixed inset-x-0 top-0 h-[3px] origin-left bg-accent rtl:origin-right"
            />

            {/* Centerpiece geometric monogram + wordmark */}
            <div className="relative z-10 flex flex-col items-center px-6">
              <div className="relative flex size-36 items-center justify-center md:size-44">
                {/* Rotating / expanding architectural indigo frame */}
                <motion.div
                  aria-hidden
                  initial={{ scale: 0.72, opacity: 0, rotate: -12 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ duration: 0.65, ease: EASE }}
                  className="absolute inset-0 border border-accent/35"
                />
                <motion.div
                  aria-hidden
                  initial={{ scale: 1.18, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
                  className="absolute inset-3 border border-border-strong"
                />
                {/* Corner registration marks */}
                <span aria-hidden className="absolute -left-1 -top-1 size-2.5 bg-accent" />
                <span aria-hidden className="absolute -bottom-1 -right-1 size-2.5 bg-accent" />

                {/* Large masked Qodily monogram */}
                <motion.div
                  initial={{ clipPath: "inset(100% 0% 0% 0%)", y: 12 }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)", y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
                  className="relative z-10 text-foreground"
                >
                  <svg
                    viewBox="0 0 373 399"
                    fill="none"
                    className="h-20 w-auto md:h-24"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden
                  >
                    <path
                      d="M0 0 C28.71 0 57.42 0 87 0 C91.95 8.58 96.9 17.16 102 26 C106.0849084 33.01302858 110.17112007 40.02510983 114.26611328 47.03222656 C117.76503227 53.02108311 121.25817064 59.01331349 124.75244141 65.00488281 C127.65471704 69.980906 130.5582908 74.95616135 133.46484375 79.9296875 C139.46777059 90.20532557 145.44187788 100.49638563 151.375 110.8125 C156.51662265 119.7487003 161.72970562 128.63911001 167 137.5 C172.91005432 147.43651159 178.73293582 157.41904601 184.49609375 167.44140625 C189.19850311 175.61864863 193.94089565 183.7716568 198.70458984 191.91333008 C201.87231433 197.33322831 205.01882587 202.76450584 208.140625 208.2109375 C208.83333235 209.41796932 209.52604067 210.62500057 210.21875 211.83203125 C211.55043968 214.15295797 212.87781516 216.4761878 214.203125 218.80078125 C214.80125 219.84363281 215.399375 220.88648438 216.015625 221.9609375 C216.80888184 223.34998291 216.80888184 223.34998291 217.61816406 224.76708984 C218.93860315 227.09138887 218.93860315 227.09138887 221 229 C232.07125279 214.40940858 239.83374085 198.16700136 246 181 C246.27827637 180.22575684 246.55655273 179.45151367 246.84326172 178.65380859 C258.5160587 145.49517528 260.6598179 110.84473468 262 76 C222.07 76 182.14 76 141 76 C141 50.92 141 25.84 141 0 C206.01 0 271.02 0 338 0 C338.0928125 24.5025 338.0928125 24.5025 338.1875 49.5 C338.21481201 54.58599609 338.24212402 59.67199219 338.27026367 64.91210938 C338.52684835 146.54768888 324.70191177 233.51040159 265.5625 294.625 C265.00691406 295.15351563 264.45132812 295.68203125 263.87890625 296.2265625 C262.70970966 298.08210768 262.70970966 298.08210768 263.75024414 300.56225586 C264.16266357 301.69671143 264.57508301 302.83116699 265 304 C265.19414993 304.67873169 265.38829987 305.35746338 265.58833313 306.0567627 C267.39550922 312.01558865 269.79863486 317.32853611 275 321 C285.16980056 324.06773003 296.69023877 322.89714632 307.125 322.5625 C322.408125 322.2840625 322.408125 322.2840625 338 322 C338 347.41 338 372.82 338 399 C302.36 399 266.72 399 230 399 C224.72 389.76 219.44 380.52 214 371 C209.00474957 362.3305571 204.00639989 353.66299633 199 345 C190.93910696 331.05155632 182.90290574 317.08996112 174.92263794 303.09527588 C170.32605777 295.03736788 165.6867584 287.00582214 161 279 C155.27751551 269.22497235 149.6415656 259.40213044 144.03125 249.5625 C138.9388078 240.63261053 133.80910035 231.72468198 128.66455078 222.82470703 C125.3336599 217.05790968 122.01504726 211.28439774 118.71484375 205.5 C118.35657501 204.872146 117.99830627 204.24429199 117.62918091 203.59741211 C115.90205822 200.56985211 114.17651248 197.54140642 112.453125 194.51171875 C111.82792969 193.41472656 111.20273438 192.31773437 110.55859375 191.1875 C109.74346313 189.75470703 109.74346313 189.75470703 108.91186523 188.29296875 C106.32281286 183.83362276 103.65297075 179.42161792 101 175 C71.3 174.505 71.3 174.505 41 174 C41 221.85 41 269.7 41 319 C78.25308356 312.3135491 112.40804729 305.68388283 146.22216797 289.55541992 C147.67647217 288.8647644 147.67647217 288.8647644 149.16015625 288.16015625 C150.02261963 287.74386963 150.88508301 287.32758301 151.77368164 286.89868164 C154 286 154 286 157 286 C158.42237319 288.53995213 159.84474158 291.07990696 161.26708984 293.61987305 C162.51994046 295.85705926 163.77287193 298.09420019 165.02587891 300.33129883 C168.27437028 306.13125854 171.52157643 311.9319285 174.765625 317.734375 C175.96874168 319.88542132 177.17186651 322.03646308 178.375 324.1875 C178.95668945 325.22841797 179.53837891 326.26933594 180.13769531 327.34179688 C182.62025097 331.77828157 185.10949573 336.20936723 187.65625 340.609375 C188.03861816 341.27042236 188.42098633 341.93146973 188.81494141 342.61254883 C189.78622354 344.28466628 190.76388781 345.95307232 191.7421875 347.62109375 C193 350 193 350 193 352 C122.38121151 391.33998949 44.54484066 399 -35 399 C-35 300.33 -35 201.66 -35 100 C10.045 99.505 10.045 99.505 56 99 C46.32405673 82.06709929 36.63843235 65.1428608 26.88085938 48.25732422 C24.94421753 44.90339437 23.01075427 41.5476497 21.078125 38.19140625 C19.78126811 35.94009373 18.48439336 33.68879151 17.1875 31.4375 C16.56665527 30.35903809 15.94581055 29.28057617 15.30615234 28.16943359 C12.5086402 23.31727682 9.69870551 18.47415059 6.8359375 13.66015625 C6.36260986 12.86359619 5.88928223 12.06703613 5.40161133 11.24633789 C4.5357448 9.7938606 3.66604464 8.34365882 2.79174805 6.89624023 C0 2.21802943 0 2.21802943 0 0 Z "
                      fill="currentColor"
                      transform="translate(35,0)"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* Wordmark + live architectural counter */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: EASE }}
                className="mt-8 flex flex-col items-center gap-3"
              >
                <span className="font-display text-3xl font-semibold tracking-[-0.06em] text-foreground md:text-4xl">
                  Qodily
                </span>
                <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  <span>BUILD · DESIGN · GROW</span>
                  <span className="text-accent tabular-nums">
                    {String(progress).padStart(3, "0")}%
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {!homeSplash && routeSkeleton && (
          <motion.div
            key="route-skeleton-loader"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: EASE }}
            className="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-[1700] overflow-hidden bg-background pt-16"
          >
            <div className="precision-hero__grid opacity-60" aria-hidden />
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="fixed inset-x-0 top-[var(--header-height)] h-[2px] origin-left bg-accent rtl:origin-right"
            />
            <div className="relative z-10 mx-auto w-[min(100%-3rem,1440px)] space-y-12 py-8">
              <div className="grid gap-10 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.55fr)] lg:items-end">
                <div className="space-y-5">
                  <SkeletonBlock className="h-3 w-28" />
                  <SkeletonBlock className="h-16 w-4/5 max-w-2xl" />
                  <SkeletonBlock className="h-16 w-3/5 max-w-xl" />
                </div>
                <div className="space-y-3 border-s-2 border-accent/40 ps-6">
                  <SkeletonBlock className="h-4 w-full" />
                  <SkeletonBlock className="h-4 w-4/5" />
                </div>
              </div>
              <SectionListSkeleton rows={4} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={pathname}
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.38, ease: EASE }}
      >
        {children}
      </motion.div>
    </>
  );
}
