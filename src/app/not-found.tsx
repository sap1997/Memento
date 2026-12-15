import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Envelope } from "@/components/objects/Envelope";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[radial-gradient(60%_40%_at_50%_0%,var(--color-blush-100),transparent_70%)] px-5 py-16 text-center">
      <div className="max-w-md">
        <Logo className="mx-auto" />
        <Envelope className="mx-auto mt-12 w-48" />
        <h1 className="mt-8 text-display-lg text-plum-900">This page wandered off</h1>
        <p className="mt-3 text-ink-muted">
          The link may be mistyped, or the surprise may have expired. Let&rsquo;s get you somewhere lovely.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <ButtonLink href="/">
            Back to Wishora
            <ButtonArrow />
          </ButtonLink>
          <ButtonLink href="/birthday-surprise" variant="secondary">
            Birthday surprises
          </ButtonLink>
        </div>
        <p className="mt-6 text-sm text-ink-muted">
          Or browse the{" "}
          <Link href="/blog" className="font-bold text-coral-700 underline underline-offset-4">
            blog
          </Link>{" "}
          and{" "}
          <Link href="/personalised-digital-gifts" className="font-bold text-coral-700 underline underline-offset-4">
            digital gifts
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
