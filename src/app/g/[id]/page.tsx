import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ExpiredGift } from "@/components/experience/ExpiredGift";
import { GiftExperience } from "@/components/experience/GiftExperience";
import { LockedGift } from "@/components/experience/LockedGift";
import { siteConfig } from "@/lib/site";
import { recipientState } from "@/lib/server/gifts";
import { ApiError } from "@/lib/server/http";

/**
 * Deliberately generic metadata: link previews (WhatsApp, iMessage, crawlers)
 * must never reveal names, messages, photos or even the occasion.
 */
export const metadata: Metadata = {
  title: { absolute: "Someone sent you a surprise · Wishora" },
  description: "Open it to see what's inside.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
  openGraph: {
    title: "Someone sent you a surprise",
    description: "Open it to see what's inside.",
    siteName: siteConfig.name,
    type: "website",
    images: [{ url: "/og/gift", width: 1200, height: 630, alt: "A wrapped Wishora gift" }],
  },
  twitter: { card: "summary_large_image", title: "Someone sent you a surprise", images: ["/og/gift"] },
};

export default async function GiftPage({ params }: PageProps<"/g/[id]">) {
  await connection();
  const { id } = await params;

  let state;
  try {
    state = await recipientState(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  if (state.state === "expired") return <ExpiredGift />;
  if (state.state === "locked") return <LockedGift unlockAt={state.unlockAt} serverNow={state.serverNow} />;
  return (
    <main>
      <GiftExperience gift={state.gift} mode="live" publicId={id} />
    </main>
  );
}
