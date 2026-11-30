import { Heart } from "lucide-react";
import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { Envelope } from "@/components/objects/Envelope";
import { GiftBox } from "@/components/objects/GiftBox";
import { PhotoScene } from "@/components/objects/PhotoScene";
import { Polaroid } from "@/components/objects/Polaroid";
import { OCCASIONS } from "@/lib/occasions";
import { themeStyle } from "@/lib/theme";
import { BrowserFrame, PhoneFrame } from "./DeviceFrames";

const birthday = OCCASIONS.birthday;
const love = OCCASIONS["i-love-you"];

function BirthdayDesktopScene() {
  return (
    <div style={themeStyle(birthday.theme)} className="occasion-surface relative aspect-[16/10] overflow-hidden">
      <AmbientParticles effect={birthday.effect} count={18} seed={11} />
      <div
        aria-hidden="true"
        className="absolute top-[14%] right-[14%] size-[44cqw] rounded-full bg-[radial-gradient(circle,var(--occ-glow),transparent_65%)] opacity-60 motion-safe:animate-glow"
      />
      {/* Right padding keeps the gift clear of the overlapping phone. */}
      <div className="absolute inset-0 grid grid-cols-[1.1fr_1fr] items-center gap-[2cqw] pr-[17cqw] pl-[7cqw]">
        <div>
          <p className="text-[1.6cqw] font-bold tracking-[0.16em] text-(--occ-accent) uppercase">
            {birthday.kicker}
          </p>
          <p className="mt-[1.6cqw] font-display font-soft text-[5.2cqw] leading-[1.02] tracking-[-0.02em] text-(--occ-ink)">
            Happy Birthday,
            <br />
            <span className="font-wonk italic">Riya</span>
          </p>
          <p className="mt-[2cqw] text-[1.65cqw] leading-[1.55] text-(--occ-muted)">
            Another year of you is the best gift the world got. Make a wish — I already got mine.
          </p>
          <span className="mt-[2.6cqw] inline-flex items-center gap-[1cqw] rounded-full bg-(--occ-accent) px-[2.4cqw] py-[1.1cqw] text-[1.55cqw] font-bold text-(--occ-accent-ink)">
            Tap to blow the candles
          </span>
        </div>
        <div className="relative pt-[4cqw] [--float-rotate:-2deg]">
          <GiftBox state="lifting" className="w-full motion-safe:animate-float" />
        </div>
      </div>
    </div>
  );
}

function LoveLetterPhoneScene() {
  return (
    <div style={themeStyle(love.theme)} className="occasion-surface relative aspect-[9/19.5] overflow-hidden">
      <AmbientParticles effect={love.effect} count={12} seed={5} />
      <div className="relative flex h-full flex-col items-center px-[8cqw] pt-[16cqw] pb-[8cqw] text-center">
        <p className="text-[4.2cqw] font-bold tracking-[0.12em] text-(--occ-accent) uppercase">A letter for you</p>
        <p className="mt-[2cqw] font-display font-soft text-[11cqw] leading-none tracking-[-0.02em] text-(--occ-ink) italic">
          Aarav
        </p>
        <div className="relative mt-[10cqw] w-[94%]">
          <Envelope
            state="open"
            letterLines={["Aarav,", "I love the way you laugh", "at your own jokes…"]}
            className="w-full"
          />
          <Polaroid rotate={7} className="absolute -right-[3cqw] -bottom-[14cqw] w-[38cqw] text-[4cqw]" caption="Goa, 2024">
            <PhotoScene variant="city" className="size-full" />
          </Polaroid>
        </div>
        <div className="mt-auto w-full">
          <p className="font-display text-[5.4cqw] leading-[1.2] text-balance text-(--occ-ink)">{love.finalQuestion}</p>
          <div className="mt-[4cqw] flex justify-center gap-[2.5cqw]">
            <span className="rounded-full bg-(--occ-accent) px-[6cqw] py-[2.6cqw] text-[4.2cqw] font-bold text-(--occ-accent-ink)">
              {love.yesLabel}
            </span>
            <span className="rounded-full bg-white/80 px-[5cqw] py-[2.6cqw] text-[4.2cqw] font-bold text-(--occ-ink) ring-1 ring-(--occ-accent)/20">
              {love.noLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroShowcase() {
  return (
    <div
      role="img"
      aria-label="Preview of Wishora surprises: a birthday gift box opening on desktop, and a love letter with a Polaroid on a phone."
      className="relative mx-auto w-full max-w-[38rem] pb-[16%] lg:max-w-none"
    >
      <BrowserFrame url="wishora.in/g/q7Kd2mX9pLwA" className="w-[85%]">
        <BirthdayDesktopScene />
      </BrowserFrame>

      <PhoneFrame className="absolute right-0 bottom-0 w-[29%] [--float-rotate:2deg] motion-safe:animate-float-slow">
        <LoveLetterPhoneScene />
      </PhoneFrame>

      <div className="absolute bottom-[3%] left-[4%] flex max-w-[64%] items-center gap-2 rounded-2xl bg-white/95 py-1.5 pr-3.5 pl-1.5 shadow-lift ring-1 ring-plum-900/5 sm:gap-2.5 sm:py-2 sm:pr-4 sm:pl-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-coral-500 font-display text-sm font-semibold text-white sm:size-8">
          R
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-xs font-bold text-plum-900 sm:text-[0.8125rem]">
            Riya opened your surprise
          </span>
          <span className="flex items-center gap-1 text-[0.6875rem] text-ink-muted sm:text-xs">
            <Heart className="size-3 text-coral-600" fill="currentColor" strokeWidth={0} />
            Just now · Birthday
          </span>
        </span>
      </div>
    </div>
  );
}
