"use client";

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/LogoMark";
import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { Envelope } from "@/components/objects/Envelope";
import { GiftBox } from "@/components/objects/GiftBox";
import { Polaroid } from "@/components/objects/Polaroid";
import { sendGiftEvent } from "@/lib/client/analytics";
import { vault } from "@/lib/client/vault";
import { cn } from "@/lib/cn";
import type { GiftRenderData } from "@/lib/gift-types";
import { OCCASIONS, formatHeadline } from "@/lib/occasions";
import { PACKAGES } from "@/lib/packages";
import { themeStyle } from "@/lib/theme";
import { BirthdayCake } from "./BirthdayCake";
import { Burst } from "./Burst";
import { DaysTogether } from "./DaysTogether";
import { ExperienceMusic } from "./ExperienceMusic";
import { FinalQuestion } from "./FinalQuestion";
import { GiftPhoto } from "./GiftPhoto";
import { Typewriter } from "./Typewriter";

const PhotoGallery = dynamic(() => import("./PhotoGallery").then((mod) => mod.PhotoGallery));
const Finale = dynamic(() => import("./Finale").then((mod) => mod.Finale));

type Stage = "intro" | "opening" | "cake" | "reveal";
type ObjectBeat = "rest" | "lifting" | "open";

interface GiftExperienceProps {
  gift: GiftRenderData;
  /** "live" records analytics and fills the viewport; "preview" is for the builder and samples. */
  mode: "live" | "preview";
  publicId?: string;
  /** Fill the viewport (defaults to true for live gifts). */
  fullHeight?: boolean;
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const OPEN_LIFT_MS = 720;
const OPEN_SETTLE_MS = 2400;

const Section = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <m.div
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    transition={{ duration: 0.7, ease: EASE }}
    className={className}
  >
    {children}
  </m.div>
);

/**
 * The recipient experience. Used verbatim by the live gift page, the builder
 * preview and the sample gifts, so what the sender previews is what they send.
 * All user text is rendered as plain React text.
 */
export function GiftExperience({ gift, mode, publicId, fullHeight, className }: GiftExperienceProps) {
  const full = fullHeight ?? mode === "live";
  const occasion = OCCASIONS[gift.occasion];
  const pkg = PACKAGES[gift.package];
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>("intro");
  const [objectBeat, setObjectBeat] = useState<ObjectBeat>("rest");
  const [typingDone, setTypingDone] = useState(false);
  const live = mode === "live" && publicId !== undefined;
  const moved = useRef(false);
  const openTimers = useRef<number[]>([]);

  useEffect(() => {
    if (live) sendGiftEvent(publicId, { type: "view", owner: vault.get(publicId) !== null });
  }, [live, publicId]);

  useEffect(() => {
    return () => {
      for (const id of openTimers.current) window.clearTimeout(id);
    };
  }, []);

  const open = () => {
    if (stage !== "intro") return;
    moved.current = true;
    setStage("opening");
    setObjectBeat("lifting");
    if (live) sendGiftEvent(publicId, { type: "open" });

    if (reduce) {
      setObjectBeat("open");
      setStage(gift.occasion === "birthday" ? "cake" : "reveal");
      return;
    }

    openTimers.current.push(
      window.setTimeout(() => setObjectBeat("open"), OPEN_LIFT_MS),
      window.setTimeout(
        () => setStage(gift.occasion === "birthday" ? "cake" : "reveal"),
        OPEN_SETTLE_MS,
      ),
    );
  };

  const finishCake = useCallback(() => setStage("reveal"), []);
  const onTypingDone = useCallback(() => setTypingDone(true), []);

  const focusOnMount = useCallback(
    (node: HTMLElement | null) => {
      if (node && moved.current && mode === "live") node.focus({ preventScroll: false });
    },
    [mode],
  );

  const headline = formatHeadline(occasion, gift.recipientName);
  const [cover, ...rest] = [...gift.photos].sort((a, b) => a.position - b.position);
  const isLetter = gift.revealStyle === "letter";
  const showQuestion = isLetter && gift.finalQuestion;

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div
          style={themeStyle(occasion.theme)}
          data-stage={stage}
          className={cn(
            "experience-shell occasion-surface relative isolate overflow-hidden",
            full ? "min-h-dvh" : "min-h-full",
            className,
          )}
        >
          <div aria-hidden="true" className="experience-vignette pointer-events-none absolute inset-0 z-0" />
          <div aria-hidden="true" className="experience-grain pointer-events-none absolute inset-0 z-0" />
          <AmbientParticles effect={occasion.effect} count={full ? 18 : 12} seed={gift.occasion.length * 7} className="-z-10" />
          <ExperienceMusic
            music={gift.music}
            playing={stage !== "intro"}
            className="fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-40"
          />

          <AnimatePresence mode="wait" initial={false}>
            {stage === "intro" || stage === "opening" ? (
              <m.section
                key="intro"
                aria-labelledby="gift-intro-title"
                exit={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
                transition={{ duration: 0.55, ease: EASE }}
                className={cn(
                  "relative z-10 mx-auto flex max-w-md flex-col items-center px-6 text-center",
                  full ? "min-h-dvh justify-center py-16" : "min-h-[38rem] justify-center py-12",
                )}
              >
                <m.p
                  className="eyebrow text-(--occ-accent)"
                  animate={stage === "opening" ? { opacity: 0.45, y: 4 } : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {occasion.kicker}
                </m.p>
                <m.h1
                  id="gift-intro-title"
                  className="mt-3 font-display text-display-lg text-balance"
                  animate={stage === "opening" ? { opacity: 0.5, scale: 0.98 } : { opacity: 1, scale: 1 }}
                  transition={{ duration: 0.55, ease: EASE }}
                >
                  {gift.recipientName}, you have a surprise
                </m.h1>
                <m.p
                  className="mt-3 text-lg text-(--occ-muted)"
                  animate={stage === "opening" ? { opacity: 0 } : { opacity: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  from <span className="font-bold text-(--occ-ink)">{gift.senderName}</span>
                </m.p>

                <button
                  type="button"
                  onClick={open}
                  disabled={stage !== "intro"}
                  aria-label={isLetter ? "Open the letter" : "Open your gift"}
                  className={cn(
                    "group relative mt-10 rounded-[2rem] p-2 transition-transform duration-500 ease-(--ease-spring) disabled:cursor-default",
                    stage === "intro" && "hover:scale-[1.03] active:scale-95",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-1/2 top-1/2 -z-10 size-52 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-opacity duration-700 sm:size-64",
                      objectBeat === "rest" ? "opacity-35 group-hover:opacity-60" : "opacity-90",
                    )}
                    style={{ background: "radial-gradient(circle, var(--occ-glow), transparent 68%)" }}
                  />
                  {isLetter ? (
                    <Envelope
                      state={objectBeat === "open" ? "open" : "sealed"}
                      className={cn(
                        "w-[min(72vw,17rem)] transition-transform duration-700",
                        stage === "intro" && "motion-safe:animate-float-slow",
                        objectBeat === "open" && "scale-105",
                      )}
                    />
                  ) : (
                    <GiftBox
                      state={objectBeat === "rest" ? "closed" : objectBeat}
                      className={cn(
                        "w-[min(64vw,15rem)] transition-transform duration-700",
                        stage === "intro" && "motion-safe:animate-float-slow",
                        objectBeat === "lifting" && "scale-105",
                        objectBeat === "open" && "scale-110",
                      )}
                    />
                  )}
                </button>
                <p
                  className={cn(
                    "mt-6 text-sm font-bold tracking-wide uppercase transition-opacity duration-500",
                    stage === "opening" && "opacity-0",
                  )}
                  aria-hidden={stage !== "intro"}
                >
                  {stage === "intro" ? (isLetter ? "Tap the seal to open" : "Tap to open") : "\u00a0"}
                </p>
                {objectBeat === "open" && !isLetter ? <Burst kind="confetti" seed={3} count={36} /> : null}
              </m.section>
            ) : null}

            {stage === "cake" ? (
              <m.section
                key="cake"
                aria-labelledby="gift-cake-title"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, ease: EASE }}
                className={cn(
                  "relative z-10 mx-auto flex max-w-md flex-col items-center px-6 text-center",
                  full ? "min-h-dvh justify-center py-16" : "min-h-[38rem] justify-center py-12",
                )}
              >
                <h2 id="gift-cake-title" ref={focusOnMount} tabIndex={-1} className="font-display text-display-lg focus:outline-none">
                  Make a wish, {gift.recipientName}
                </h2>
                <p className="mt-2 mb-6 text-(--occ-muted)">Then blow out the candles.</p>
                <BirthdayCake onComplete={finishCake} />
              </m.section>
            ) : null}

            {stage === "reveal" ? (
              <m.article
                key="reveal"
                aria-labelledby="gift-headline"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7 }}
                className="relative z-10 mx-auto flex max-w-xl flex-col gap-16 px-6 pt-16 pb-20 sm:pt-20"
              >
                <Burst kind={gift.occasion === "birthday" ? "confetti" : occasion.effect === "hearts" ? "hearts" : "mixed"} seed={5} />
                <header className="text-center">
                  <m.p
                    className="eyebrow text-(--occ-accent)"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: EASE }}
                  >
                    {occasion.kicker}
                  </m.p>
                  <m.h2
                    id="gift-headline"
                    ref={focusOnMount}
                    tabIndex={-1}
                    className="mt-3 font-display text-display-xl text-balance focus:outline-none"
                    initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.75, ease: EASE, delay: 0.12 }}
                  >
                    {headline}
                  </m.h2>
                </header>

                {!isLetter && cover ? (
                  <m.div
                    className="mx-auto w-[min(76vw,19rem)]"
                    initial={{ opacity: 0, y: 36, rotate: -8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, rotate: -3, scale: 1 }}
                    transition={{ duration: 0.85, ease: EASE, delay: 0.2 }}
                  >
                    <Polaroid rotate={0} caption={`For ${gift.recipientName}`} className="[&_figcaption]:text-xl">
                      <GiftPhoto photo={cover} alt={`A photo from ${gift.senderName}`} sizes="(min-width: 640px) 304px, 76vw" eager />
                    </Polaroid>
                  </m.div>
                ) : null}

                <m.div
                  initial={{ opacity: 0, y: 90, rotate: 0 }}
                  animate={{ opacity: 1, y: 0, rotate: isLetter ? -1 : 0.6 }}
                  transition={{ duration: 0.95, ease: EASE, delay: isLetter ? 0.15 : 0.28 }}
                  className="relative rounded-[0.5rem] bg-(--occ-paper) px-7 py-9 text-(--occ-paper-ink) shadow-object sm:px-10 sm:py-12"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[0.5rem] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_2.05rem,color-mix(in_oklab,var(--occ-paper-ink)_9%,transparent)_2.05rem,color-mix(in_oklab,var(--occ-paper-ink)_9%,transparent)_calc(2.05rem+1px))] opacity-70"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-12 size-32 rounded-full opacity-50"
                    style={{ background: "radial-gradient(circle, var(--occ-glow), transparent 70%)" }}
                  />
                  <p className="relative font-display text-2xl italic">
                    {isLetter ? `Dear ${gift.recipientName},` : `For ${gift.recipientName},`}
                  </p>
                  <Typewriter
                    text={gift.message}
                    play
                    onDone={onTypingDone}
                    className="relative mt-5 font-display text-[1.1875rem] leading-[2.05rem]"
                  />
                  <p
                    className={cn(
                      "relative mt-6 text-right font-display text-xl italic transition-opacity duration-700",
                      typingDone ? "opacity-100" : "opacity-0",
                    )}
                  >
                    — {gift.senderName}
                  </p>
                </m.div>

                {gift.sinceDate ? (
                  <Section>
                    <DaysTogether sinceDate={gift.sinceDate} label={occasion.sinceLabel ?? "Together since"} />
                  </Section>
                ) : null}

                {isLetter && cover ? (
                  <Section className="mx-auto w-[min(76vw,19rem)]">
                    <Polaroid rotate={-3} caption={`For ${gift.recipientName}`} className="[&_figcaption]:text-xl">
                      <GiftPhoto photo={cover} alt={`A photo from ${gift.senderName}`} sizes="(min-width: 640px) 304px, 76vw" eager />
                    </Polaroid>
                  </Section>
                ) : null}

                {rest.length > 0 ? (
                  <Section>
                    <PhotoGallery photos={rest} recipientName={gift.recipientName} />
                  </Section>
                ) : null}

                {showQuestion ? (
                  <Section>
                    <FinalQuestion
                      question={gift.finalQuestion!}
                      yesLabel={occasion.yesLabel}
                      noLabel={occasion.noLabel}
                      senderName={gift.senderName}
                      onAnswer={live ? (answer) => sendGiftEvent(publicId, { type: "answer", answer }) : undefined}
                    />
                  </Section>
                ) : null}

                {pkg.limits.finaleAnimation ? (
                  <Section>
                    <Finale headline={headline} senderName={gift.senderName} />
                  </Section>
                ) : null}

                {mode === "live" ? (
                  <footer className="mt-4 flex flex-col items-center gap-3 text-center text-sm text-(--occ-muted)">
                    <LogoMark className="size-8" tone={occasion.theme.scheme === "dark" ? "light" : "color"} />
                    <p>
                      Made with love on <span className="font-bold text-(--occ-ink)">Wishora</span>
                    </p>
                    <Link href="/create" className="font-bold text-(--occ-ink) underline underline-offset-4">
                      Create your own surprise
                    </Link>
                  </footer>
                ) : null}
              </m.article>
            ) : null}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
