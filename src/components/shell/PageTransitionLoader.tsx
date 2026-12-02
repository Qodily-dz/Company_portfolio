"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { LogoLoaderScreen } from "./LogoLoaderScreen";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Creative architectural Qodily logo loader on initial site open and on every
 * page switch, followed by a smooth upward curtain wipe.
 */
export function PageTransitionLoader({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(true);
  const [isInitial, setIsInitial] = useState(true);
  const [progress, setProgress] = useState(0);
  const firstMountRef = useRef(true);

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(() => setLoading(false), 0);
      return () => clearTimeout(t);
    }

    const initial = firstMountRef.current;
    firstMountRef.current = false;

    const totalMs = initial ? 850 : 480;
    const start = setTimeout(() => {
      setIsInitial(initial);
      setLoading(true);
      setProgress(0);
    }, 0);

    const step1 = setTimeout(() => setProgress(42), Math.round(totalMs * 0.16));
    const step2 = setTimeout(() => setProgress(78), Math.round(totalMs * 0.45));
    const step3 = setTimeout(() => setProgress(100), Math.round(totalMs * 0.78));
    const done = setTimeout(() => setLoading(false), totalMs);

    return () => {
      clearTimeout(start);
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(step3);
      clearTimeout(done);
    };
  }, [pathname, reduced]);

  return (
    <>
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key={isInitial ? "initial-logo-loader" : `route-logo-loader-${pathname}`}
            aria-label="Loading Qodily"
            initial={isInitial ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } : { opacity: 0 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{
              clipPath: "inset(0% 0% 100% 0%)",
              transition: { duration: reduced ? 0 : 0.48, ease: EASE },
            }}
            transition={{ duration: reduced ? 0 : 0.14, ease: EASE }}
            className="fixed inset-0 z-[3000]"
          >
            <LogoLoaderScreen
              progress={progress}
              duration={isInitial ? 0.75 : 0.42}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={pathname}
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.36, ease: EASE }}
      >
        {children}
      </motion.div>
    </>
  );
}
