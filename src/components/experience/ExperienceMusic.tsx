"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { GiftMusicView } from "@/lib/gift-types";

interface ExperienceMusicProps {
  music: GiftMusicView | null;
  /** When true, start playback (must follow a user gesture such as open). */
  playing: boolean;
  className?: string;
}

/**
 * Soft-loop soundtrack for paid experiences. Starts only when `playing` flips true
 * after a user gesture. Mute state is session-local.
 */
export function ExperienceMusic({ music, playing, className }: ExperienceMusicProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!music?.src) return;
    const audio = new Audio(music.src);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.55;
    audioRef.current = audio;
    setReady(true);
    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
      setReady(false);
    };
  }, [music?.src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !ready) return;
    audio.muted = muted;
    if (playing && !muted) {
      void audio.play().catch(() => undefined);
    } else if (!playing) {
      audio.pause();
    }
  }, [playing, muted, ready]);

  if (!music) return null;

  return (
    <div className={cn("pointer-events-auto", className)}>
      <button
        type="button"
        onClick={() => {
          setMuted((m) => {
            const next = !m;
            const audio = audioRef.current;
            if (audio) {
              audio.muted = next;
              if (!next && playing) void audio.play().catch(() => undefined);
            }
            return next;
          });
        }}
        className="grid size-11 place-items-center rounded-full bg-(--occ-surface)/90 text-(--occ-ink) shadow-soft ring-1 ring-(--occ-ink)/10 backdrop-blur-sm"
        aria-label={muted ? "Unmute music" : "Mute music"}
        aria-pressed={muted}
      >
        {muted ? <VolumeX className="size-5" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}
      </button>
    </div>
  );
}
