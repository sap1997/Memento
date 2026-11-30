import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { Cake } from "@/components/objects/Cake";
import { Envelope } from "@/components/objects/Envelope";
import { GiftBox } from "@/components/objects/GiftBox";
import { PhotoScene } from "@/components/objects/PhotoScene";
import { Polaroid } from "@/components/objects/Polaroid";
import type { ExampleGift } from "@/lib/examples";
import { formatCount } from "@/lib/format";
import { OCCASIONS, formatHeadline } from "@/lib/occasions";
import { themeStyle } from "@/lib/theme";

/** The rendered "screen" of a sample gift. Sized with cqw so it scales with the card. */
export function ExampleScene({ example }: { example: ExampleGift }) {
  const occasion = OCCASIONS[example.occasion];

  return (
    <div className="@container">
      <div
        style={themeStyle(occasion.theme)}
        className="occasion-surface relative aspect-[4/5] overflow-hidden rounded-[1.25rem]"
      >
        <AmbientParticles effect={occasion.effect} count={14} seed={example.id.length * 7} />

        <div className="relative flex h-full flex-col px-[8cqw] pt-[9cqw] pb-[7cqw]">
          <p className="text-[3.4cqw] font-bold tracking-[0.14em] text-(--occ-accent) uppercase">{occasion.kicker}</p>
          <p className="mt-[2.5cqw] font-display font-soft text-[8.6cqw] leading-[1.04] tracking-[-0.02em] text-balance text-(--occ-ink)">
            {formatHeadline(occasion, example.recipient)}
          </p>

          <div className="relative mt-auto">
            <FeatureArt example={example} />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureArt({ example }: { example: ExampleGift }) {
  const occasion = OCCASIONS[example.occasion];

  switch (example.feature) {
    case "cake":
      return (
        <div className="mx-auto w-[92%]">
          <Cake candles={3} extinguished={[2]} className="w-full" />
        </div>
      );
    case "gift":
      return (
        <div className="mx-auto w-[70%] [--float-rotate:2deg]">
          <GiftBox className="w-full motion-safe:animate-float" />
        </div>
      );
    case "envelope":
      return (
        <div>
          <p className="mb-[6cqw] text-[4cqw] leading-[1.5] text-(--occ-muted) italic">“{example.excerpt}”</p>
          <Envelope className="mx-auto w-[88%]" />
        </div>
      );
    case "counter":
      return (
        <div className="flex items-end justify-between gap-[4cqw]">
          <div className="pb-[4cqw]">
            <p className="font-display text-[13cqw] leading-none font-medium text-(--occ-accent) tabular-nums">
              {formatCount(example.daysTogether ?? 0)}
            </p>
            <p className="mt-[1.5cqw] text-[3.6cqw] font-bold tracking-[0.12em] text-(--occ-muted) uppercase">
              days together
            </p>
          </div>
          <Polaroid rotate={5} className="w-[46%] shrink-0 text-[3.8cqw]" caption="Our first trip">
            <PhotoScene variant={example.photo ?? "sunset"} className="size-full" />
          </Polaroid>
        </div>
      );
    case "polaroid":
      return (
        <div className="relative mx-auto h-[60cqw] w-[86%]">
          <Polaroid rotate={-8} tape={false} className="absolute top-0 left-0 w-[52%] text-[3.6cqw]" caption="2015">
            <PhotoScene variant="city" className="size-full" />
          </Polaroid>
          <Polaroid rotate={6} className="absolute top-[8cqw] right-0 w-[54%] text-[3.6cqw]" caption="Still us">
            <PhotoScene variant={example.photo ?? "beach"} className="size-full" />
          </Polaroid>
        </div>
      );
    case "question":
      return (
        <div className="text-center">
          <Envelope
            state="open"
            letterLines={[`${example.recipient},`, "Every road I've taken", "has led me to you."]}
            className="mx-auto w-[82%]"
          />
          <p className="mt-[6cqw] font-display text-[6.6cqw] text-(--occ-ink) italic">{occasion.finalQuestion}</p>
          <div className="mt-[3.5cqw] flex justify-center gap-[2.5cqw]" aria-hidden="true">
            <span className="rounded-full bg-(--occ-accent) px-[7cqw] py-[2.4cqw] text-[3.8cqw] font-bold text-(--occ-accent-ink)">
              {occasion.yesLabel}
            </span>
            <span className="rounded-full px-[5cqw] py-[2.4cqw] text-[3.8cqw] font-bold text-(--occ-muted) ring-1 ring-(--occ-muted)/40">
              {occasion.noLabel}
            </span>
          </div>
        </div>
      );
  }
}
