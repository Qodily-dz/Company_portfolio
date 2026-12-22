import type { Metadata } from "next";
import "../globals.css";
import { VerifiedSessionGate } from "@/components/admin/VerifiedSessionGate";

export const metadata: Metadata = { title: "Team workspace | Qodily", robots: { index: false, follow: false } };

export default function RoleLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body className="bg-background text-foreground antialiased" suppressHydrationWarning><VerifiedSessionGate>{children}</VerifiedSessionGate></body></html>;
}
