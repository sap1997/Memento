"use client";

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonArrow } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import {
  CREATE_STEPS,
  canAdvance,
  createHref,
  nextStep,
  previousStep,
  type CreateSelection,
  type CreateStep,
} from "@/lib/create-flow";
import { formatPaise } from "@/lib/format";
import { OCCASIONS, type OccasionId } from "@/lib/occasions";
import { PACKAGES, type PackageId } from "@/lib/packages";
import { themeStyle } from "@/lib/theme";
import { FlowStepper } from "./FlowStepper";
import { OccasionPicker } from "./OccasionPicker";
import { PackagePicker } from "./PackagePicker";
import { ReviewPanel } from "./ReviewPanel";
import { ThemePreview } from "./ThemePreview";

const COPY: Record<CreateStep, { eyebrow: string; title: string; description: (s: CreateSelection) => string }> = {
  occasion: {
    eyebrow: "Step 1 of 3",
    title: "What are we celebrating?",
    description: () => "Choose the feeling. Each one comes with its own colours, words and reveal.",
  },
  package: {
    eyebrow: "Step 2 of 3",
    title: "Choose your package",
    description: (s) =>
      s.occasion
        ? `How big should this ${OCCASIONS[s.occasion].name.toLowerCase()} surprise be? One-time payment, no subscription.`
        : "One-time payment, no subscription.",
  },
  review: {
    eyebrow: "Step 3 of 3",
    title: "Your surprise so far",
    description: () => "Here’s the foundation. Next, you’ll make it unmistakably yours.",
  },
};

interface CreateFlowProps {
  initialSelection: CreateSelection;
  initialStep: CreateStep;
}

export function CreateFlow({ initialSelection, initialStep }: CreateFlowProps) {
  const [selection, setSelection] = useState<CreateSelection>(initialSelection);
  const [step, setStep] = useState<CreateStep>(initialStep);
  const hasNavigated = useRef(false);

  const occasion = selection.occasion ? OCCASIONS[selection.occasion] : null;
  const pkg = selection.package ? PACKAGES[selection.package] : null;

  useEffect(() => {
    window.history.replaceState(null, "", createHref(selection));
  }, [selection]);

  // Steps cross-fade (the old panel exits before the new one mounts), so focus
  // the new heading when it actually mounts rather than when `step` changes.
  const focusHeading = useCallback((node: HTMLHeadingElement | null) => {
    if (!node || !hasNavigated.current) return;
    node.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const goTo = (target: CreateStep) => {
    hasNavigated.current = true;
    setStep(target);
  };

  const reachable = CREATE_STEPS.filter((s) => {
    if (s === "occasion") return true;
    if (s === "package") return selection.occasion !== null;
    return selection.occasion !== null && selection.package !== null;
  });

  const copy = COPY[step];
  const advance = canAdvance(step, selection);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative isolate min-h-[calc(100dvh-4rem)] pt-24 lg:pt-28">
          <AnimatePresence initial={false}>
            <m.div
              key={occasion?.id ?? "none"}
              aria-hidden="true"
              style={occasion ? themeStyle(occasion.theme) : undefined}
              className="absolute inset-0 -z-10 bg-[radial-gradient(70%_45%_at_80%_0%,color-mix(in_oklab,var(--occ-glow)_34%,transparent),transparent_70%),radial-gradient(50%_40%_at_0%_30%,color-mix(in_oklab,var(--occ-glow)_16%,transparent),transparent_70%)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            />
          </AnimatePresence>

          <Container>
            <FlowStepper current={step} reachable={reachable} onSelect={goTo} />

            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-14">
              <div className="min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <m.section
                    key={step}
                    aria-labelledby="create-step-title"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="eyebrow text-coral-700">{copy.eyebrow}</p>
                    <h1
                      id="create-step-title"
                      ref={focusHeading}
                      tabIndex={-1}
                      className="mt-2 text-display-lg text-plum-900 focus:outline-none"
                    >
                      {copy.title}
                    </h1>
                    <p className="mt-3 max-w-xl text-[1.0625rem] leading-relaxed text-ink-muted">
                      {copy.description(selection)}
                    </p>

                    <div className="mt-8">
                      {step === "occasion" ? (
                        <OccasionPicker
                          value={selection.occasion}
                          onChange={(id: OccasionId) => setSelection((s) => ({ ...s, occasion: id }))}
                        />
                      ) : null}
                      {step === "package" ? (
                        <PackagePicker
                          value={selection.package}
                          onChange={(id: PackageId) => setSelection((s) => ({ ...s, package: id }))}
                        />
                      ) : null}
                      {step === "review" && occasion && pkg ? (
                        <ReviewPanel
                          occasion={occasion}
                          pkg={pkg}
                          onChangeOccasion={() => goTo("occasion")}
                          onChangePackage={() => goTo("package")}
                        />
                      ) : null}
                    </div>
                  </m.section>
                </AnimatePresence>
              </div>

              <aside aria-label="Live theme preview" className="hidden lg:block">
                <div className="sticky top-28">
                  <ThemePreview occasion={occasion} pkg={pkg} />
                  {occasion ? (
                    <p className="mt-4 text-center text-sm text-ink-muted">
                      Preview of the <span className="font-bold text-plum-800">{occasion.name}</span> theme
                    </p>
                  ) : null}
                </div>
              </aside>
            </div>
          </Container>

          {/* Action bar */}
          <div className="sticky bottom-0 z-30 mt-12 border-t border-line bg-ivory-50/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg">
            <Container className="flex h-[4.5rem] items-center justify-between gap-3">
              <div className="min-w-0" aria-live="polite">
                {occasion || pkg ? (
                  <>
                    <p className="truncate text-sm font-bold text-plum-900">
                      {[occasion?.name, pkg?.name].filter(Boolean).join(" · ")}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {pkg ? `${formatPaise(pkg.pricePaise)} one-time` : "Choose a package next"}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-ink-muted">Nothing selected yet</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {step !== "occasion" ? (
                  <Button variant="ghost" onClick={() => goTo(previousStep(step))} className="px-3.5">
                    <ArrowLeft className="size-4" strokeWidth={2.2} aria-hidden="true" />
                    Back
                  </Button>
                ) : null}
                {step !== "review" ? (
                  <Button onClick={() => goTo(nextStep(step))} disabled={!advance}>
                    {step === "package" ? "Review" : "Continue"}
                    <ButtonArrow />
                  </Button>
                ) : null}
              </div>
            </Container>
          </div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
