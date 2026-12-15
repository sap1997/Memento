import { ButtonLink } from "@/components/ui/Button";
import { GiftBox } from "@/components/objects/GiftBox";

export default function GiftNotFound() {
  return (
    <main className="occasion-surface grid min-h-dvh place-items-center px-6 py-16 text-center">
      <div className="max-w-md">
        <GiftBox className="mx-auto w-40 opacity-90" />
        <h1 className="mt-8 font-display text-display-lg text-plum-900">We couldn&rsquo;t find this surprise</h1>
        <p className="mt-3 text-ink-muted">
          The link may be incomplete, or the surprise isn&rsquo;t ready yet. Ask the person who sent it to share the
          link again.
        </p>
        <ButtonLink href="/" variant="secondary" className="mt-8">
          Visit Wishora
        </ButtonLink>
      </div>
    </main>
  );
}
