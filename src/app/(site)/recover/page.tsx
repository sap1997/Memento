import type { Metadata } from "next";
import { RecoverPanel } from "@/components/share/RecoverPanel";

export const metadata: Metadata = {
  title: "Find your surprise",
  description: "Recover the link to a surprise you paid for.",
  robots: { index: false, follow: false },
};

export default function RecoverPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-24 pb-16 sm:px-8 lg:pt-28">
      <p className="eyebrow text-coral-700">Link recovery</p>
      <h1 className="mt-2 text-display-lg text-plum-900">Find your surprise</h1>
      <p className="mt-3 text-[1.0625rem] text-ink-muted">
        Closed the tab after paying, or switched devices? Here&rsquo;s how to get your link back.
      </p>
      <RecoverPanel />
    </div>
  );
}
