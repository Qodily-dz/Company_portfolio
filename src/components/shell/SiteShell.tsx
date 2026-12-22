import type { ReactNode } from "react";
import { Header } from "./header/Header";
import { Footer } from "./footer/Footer";
import { cn } from "@/lib/utils";
import type { PublicSiteContent } from "@/lib/site-content";

type SiteShellProps = {
  children: ReactNode;
  variant?: "default" | "editorial";
  content?: PublicSiteContent | null;
};

export function SiteShell({ children, variant = "default", content }: SiteShellProps) {
  return (
    <div
      className={cn(
        "qodily-editorial-site flex min-h-screen flex-col",
        variant === "editorial" && "qodily-editorial-home",
      )}
    >
      <Header editorial />
      {/* Fixed header spacer so in-page content starts below it. */}
      <div className="h-[var(--header-height)]" aria-hidden />
      <main id="main" className="flex-1">{children}</main>
      <Footer content={content} />
    </div>
  );
}
