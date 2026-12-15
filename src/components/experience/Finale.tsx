"use client";

import { m } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { Burst } from "./Burst";

interface FinaleProps {
  headline: string;
  senderName: string;
}

/** Ultimate only: a full-screen closing celebration. */
export function Finale({ headline, senderName }: FinaleProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [run, setRun] = useState(0);

  const open = () => {
    setRun((r) => r + 1);
    dialogRef.current?.showModal();
  };

  return (
    <div className="text-center">
      <button
        type="button"
        onClick={open}
        className="inline-flex h-14 items-center gap-2 rounded-full bg-(--occ-accent) px-8 text-lg font-bold text-(--occ-accent-ink) shadow-[0_14px_30px_-14px_var(--occ-accent)] transition-transform hover:scale-105 active:scale-95"
      >
        <Sparkles className="size-5" aria-hidden="true" />
        One last thing…
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="finale-title"
        onClose={() => setRun(0)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-inherit backdrop:bg-transparent"
      >
        {run > 0 ? (
          <div className="occasion-surface relative isolate grid h-full place-items-center overflow-hidden px-6 text-center">
            <AmbientParticles effect="stars" count={26} seed={run * 13} className="-z-10" />
            <Burst kind="mixed" seed={run * 7} count={70} />
            <m.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-lg"
            >
              <p id="finale-title" className="font-display text-display-xl text-balance italic">
                {headline}
              </p>
              <p className="mt-6 text-xl">
                With all my love,
                <br />
                <span className="font-display text-2xl font-semibold">{senderName}</span>
              </p>
            </m.div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="absolute top-5 right-5 grid size-12 place-items-center rounded-full bg-(--occ-surface) shadow-lift"
              aria-label="Close"
            >
              <X className="size-5" strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
