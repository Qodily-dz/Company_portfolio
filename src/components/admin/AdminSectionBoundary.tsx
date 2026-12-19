"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

const copy = {
  en: { title: "This section could not be displayed", body: "Your other dashboard pages are still available. Reload this section to try again.", retry: "Reload section" },
  fr: { title: "Cette section ne peut pas être affichée", body: "Les autres pages restent disponibles. Rechargez cette section pour réessayer.", retry: "Recharger la section" },
  ar: { title: "تعذر عرض هذا القسم", body: "ما زالت صفحات لوحة التحكم الأخرى متاحة. أعد تحميل هذا القسم للمحاولة مجددًا.", retry: "إعادة تحميل القسم" },
};

export class AdminSectionBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Admin section render failed", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const locale = typeof document === "undefined" ? "en" : document.documentElement.lang;
    const text = copy[locale === "ar" || locale === "fr" ? locale : "en"];
    return <section role="alert" className="rounded-xl border border-error/30 bg-surface p-6 text-foreground shadow-sm">
      <h2 className="text-lg font-semibold">{text.title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{text.body}</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft">{text.retry}</button>
    </section>;
  }
}
