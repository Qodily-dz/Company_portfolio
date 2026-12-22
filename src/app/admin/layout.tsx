import type { Metadata, Viewport } from "next";
import "../globals.css";
import { AdminAccessGate } from "@/components/admin/AdminAccessGate";
import { VerifiedSessionGate } from "@/components/admin/VerifiedSessionGate";

export const metadata: Metadata = {
  title: "Control Center — Qodily-dz",
  description: "Qodily-dz internal content and operations dashboard.",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f5f3",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=2" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2" />
      </head>
      <body className="bg-background text-foreground antialiased" suppressHydrationWarning>
        <VerifiedSessionGate><AdminAccessGate>{children}</AdminAccessGate></VerifiedSessionGate>
      </body>
    </html>
  );
}
