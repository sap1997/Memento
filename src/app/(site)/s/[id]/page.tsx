import type { Metadata } from "next";
import { SenderDashboard } from "@/components/share/SenderDashboard";

export const metadata: Metadata = {
  title: "Your surprise",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SenderPage({ params }: PageProps<"/s/[id]">) {
  const { id } = await params;
  return <SenderDashboard publicId={id} />;
}
