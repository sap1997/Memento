import { Logo } from "@/components/brand/Logo";
import { Envelope } from "@/components/objects/Envelope";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";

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
        <ButtonLink href="/" className="mt-8">
          Back to Wishora
          <ButtonArrow />
        </ButtonLink>
      </div>
    </main>
  );
}
