import type { Metadata } from "next";
import { CreateFlow } from "@/components/create/CreateFlow";
import type { PaymentMode } from "@/components/create/ReviewPanel";
import { initialStep, parseCreateParams } from "@/lib/create-flow";
import { paymentDriver, readEnv } from "@/lib/server/env";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Create a Personalised Digital Surprise",
  description:
    "Choose an occasion, write your message, add photos, preview the exact reveal, then pay once and share a private Wishora link.",
  path: "/create",
});

interface CreatePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function currentPaymentMode(): PaymentMode {
  try {
    const driver = paymentDriver();
    if (driver === "local") return "local";
    if (driver === "payu") return readEnv().PAYU_MODE === "live" ? "payu" : "payu-test";
    return readEnv().RAZORPAY_KEY_ID?.startsWith("rzp_test_") ? "razorpay-test" : "razorpay";
  } catch {
    return "unavailable";
  }
}

export default async function CreatePage({ searchParams }: CreatePageProps) {
  const selection = parseCreateParams(await searchParams);
  return (
    <CreateFlow initialSelection={selection} initialStep={initialStep(selection)} paymentMode={currentPaymentMode()} />
  );
}
