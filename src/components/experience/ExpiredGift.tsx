import { ButtonLink } from "@/components/ui/Button";
import { Envelope } from "@/components/objects/Envelope";

export function ExpiredGift() {
  return (
    <div className="occasion-surface grid min-h-dvh place-items-center px-6 py-16 text-center">
      <div className="max-w-md">
        <Envelope className="mx-auto w-48 opacity-80" />
        <h1 className="mt-8 font-display text-display-lg text-plum-900">This surprise has ended</h1>
        <p className="mt-3 text-ink-muted">
          Wishora surprises are kept for a limited time to protect everyone&rsquo;s privacy. Its message and photos have
          been deleted.
        </p>
        <ButtonLink href="/create" className="mt-8">
          Create a new surprise
        </ButtonLink>
      </div>
    </div>
  );
}
