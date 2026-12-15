"use client";

import { m } from "framer-motion";
import { useState, type PointerEvent } from "react";
import { Burst } from "./Burst";

interface FinalQuestionProps {
  question: string;
  yesLabel: string;
  noLabel: string;
  senderName: string;
  onAnswer?: (answer: "yes" | "no") => void;
}

const NO_STAGES = (noLabel: string) => [noLabel, "Are you sure?", "Think once more?"];
const MAX_DODGES = 3;

/**
 * The closing question. The "No" button is playful — it dodges a mouse pointer a
 * few times and asks for confirmation — but it always works by keyboard and touch.
 */
export function FinalQuestion({ question, yesLabel, noLabel, senderName, onAnswer }: FinalQuestionProps) {
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const [noStage, setNoStage] = useState(0);
  const [dodge, setDodge] = useState({ x: 0, y: 0, count: 0 });
  const labels = NO_STAGES(noLabel);

  const choose = (value: "yes" | "no") => {
    setAnswer(value);
    onAnswer?.(value);
  };

  const onNoPointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse" || dodge.count >= MAX_DODGES) return;
    const sign = () => (Math.random() > 0.5 ? 1 : -1);
    setDodge((d) => ({ x: sign() * (50 + Math.random() * 60), y: sign() * (10 + Math.random() * 30), count: d.count + 1 }));
  };

  const onNo = () => {
    if (noStage < labels.length - 1) setNoStage((s) => s + 1);
    else choose("no");
  };

  return (
    <section aria-labelledby="final-question" className="text-center">
      <h2 id="final-question" className="font-display text-display-md text-balance">
        {question}
      </h2>
      <div aria-live="polite" className="mt-8 min-h-28">
        {answer === null ? (
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => choose("yes")}
              className="h-14 min-w-36 rounded-full bg-(--occ-accent) px-8 text-lg font-bold text-(--occ-accent-ink) shadow-[0_14px_30px_-14px_var(--occ-accent)] transition-transform hover:scale-105 active:scale-95"
            >
              {yesLabel}
            </button>
            <m.button
              type="button"
              onClick={onNo}
              onPointerEnter={onNoPointerEnter}
              animate={{ x: dodge.x, y: dodge.y }}
              transition={{ type: "spring", stiffness: 380, damping: 22 }}
              className="h-12 min-w-28 rounded-full bg-(--occ-surface) px-6 font-bold ring-1 ring-current/20 transition-colors"
            >
              {labels[noStage]}
            </m.button>
          </div>
        ) : answer === "yes" ? (
          <>
            <Burst kind="mixed" seed={11} count={56} />
            <m.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="font-display text-display-md text-(--occ-accent) italic"
            >
              Yay!
            </m.p>
            <p className="mt-2 text-lg">{senderName} is going to be so happy.</p>
          </>
        ) : (
          <p className="text-lg">That&rsquo;s okay. {senderName} will always be here for you.</p>
        )}
      </div>
    </section>
  );
}
