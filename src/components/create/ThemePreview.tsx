import { Sparkle } from "@/components/brand/Sparkle";
import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { Envelope } from "@/components/objects/Envelope";
import { GiftBox } from "@/components/objects/GiftBox";
import { cn } from "@/lib/cn";
import { formatPaise } from "@/lib/format";
import type { Occasion, RevealStyle } from "@/lib/occasions";
import type { GiftPackage } from "@/lib/packages";
import { themeStyle } from "@/lib/theme";

interface ThemePreviewProps {
  occasion: Occasion | null;
  pkg: GiftPackage | null;
  className?: string;
  /** Live personalisation from the builder, when available. */
  recipientName?: string;
  message?: string;
  revealStyle?: RevealStyle | null;
}

/** Splits the headline template so the recipient slot can render the name or a placeholder. */
function HeadlineWithPlaceholder({ template, name }: { template: string; name?: string }) {
  const [before = "", after = ""] = template.split("{recipient}");
  return (
    <>
      {before}
      {name ? (
        <span className="font-wonk italic">{name}</span>
      ) : (
        <span className="font-wonk italic underline decoration-(--occ-accent)/40 decoration-dashed decoration-2 underline-offset-[0.18em]">
          their name
        </span>
      )}
      {after}
    </>
  );
}

/** A themed postcard showing how the chosen occasion will look and feel. */
export function ThemePreview({ occasion, pkg, className, recipientName, message, revealStyle }: ThemePreviewProps) {
  if (!occasion) {
    return (
      <div
        className={cn(
          "grid aspect-[4/5] place-items-center rounded-panel border border-dashed border-plum-200 bg-white/50 p-8 text-center",
          className,
        )}
      >
        <div>
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-plum-50 text-coral-600">
            <Sparkle className="size-5" />
          </span>
          <p className="mt-4 font-display text-xl text-plum-900">Pick a moment</p>
          <p className="mt-1.5 text-sm text-ink-muted">Its colours, words and reveal will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("@container", className)}>
      <div
        style={themeStyle(occasion.theme)}
        className="experience-shell occasion-surface relative flex aspect-[4/5] flex-col overflow-hidden rounded-panel p-[8cqw] shadow-lift"
      >
        <div aria-hidden="true" className="experience-vignette pointer-events-none absolute inset-0 opacity-40" />
        <div aria-hidden="true" className="experience-grain pointer-events-none absolute inset-0 opacity-20" />
        <AmbientParticles effect={occasion.effect} count={14} seed={occasion.id.length * 13} />
        <p className="relative text-[3.4cqw] font-bold tracking-[0.14em] text-(--occ-accent) uppercase">
          {occasion.kicker}
        </p>
        <p className="relative mt-[3cqw] font-display font-soft text-[8.4cqw] leading-[1.06] tracking-[-0.02em] text-(--occ-ink)">
          <HeadlineWithPlaceholder template={occasion.headline} name={recipientName?.trim() || undefined} />
        </p>
        <p className="relative mt-[4cqw] line-clamp-3 text-[3.9cqw] leading-[1.55] whitespace-pre-line text-(--occ-muted)">
          {message?.trim() || occasion.defaultMessage}
        </p>

        <div className="relative mt-auto flex items-end justify-between gap-[4cqw]">
          <div className="w-[52%] [--float-rotate:-2deg]">
            {(revealStyle ?? occasion.defaultReveal) === "gift" ? (
              <GiftBox className="w-full motion-safe:animate-float" />
            ) : (
              <Envelope className="w-full motion-safe:animate-float" />
            )}
          </div>
          {pkg ? (
            <span className="mb-[2cqw] rounded-full bg-(--occ-surface) px-[4cqw] py-[2cqw] text-[3.4cqw] font-bold text-(--occ-ink) shadow-soft">
              {pkg.name} · {formatPaise(pkg.pricePaise)}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
