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

const TARGET_VOLUME = 0.55;
const FADE_MS = 1400;
const FADE_STEPS = 28;

/**
 * Soft-loop soundtrack for paid experiences. Starts only when `playing` flips true
 * after a user gesture. Fades in/out so the open feels scored, not abrupt.
 */
export function ExperienceMusic({ music, playing, className }: ExperienceMusicProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!music?.src) return;
    const audio = new Audio(music.src);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;
    setReady(true);
    return () => {
      if (fadeRef.current != null) window.clearInterval(fadeRef.current);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
      setReady(false);
    };
  }, [music?.src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !ready) return;
    if (fadeRef.current != null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }

    audio.muted = muted;
    if (playing && !muted) {
      audio.volume = 0;
      void audio.play().catch(() => undefined);
      const step = TARGET_VOLUME / FADE_STEPS;
      fadeRef.current = window.setInterval(() => {
        if (!audioRef.current) return;
        const next = Math.min(TARGET_VOLUME, audioRef.current.volume + step);
        audioRef.current.volume = next;
        if (next >= TARGET_VOLUME && fadeRef.current != null) {
          window.clearInterval(fadeRef.current);
          fadeRef.current = null;
        }
      }, FADE_MS / FADE_STEPS);
    } else if (!playing) {
      const start = audio.volume;
      if (start <= 0) {
        audio.pause();
        return;
      }
      const step = start / FADE_STEPS;
      fadeRef.current = window.setInterval(() => {
        if (!audioRef.current) return;
        const next = Math.max(0, audioRef.current.volume - step);
        audioRef.current.volume = next;
        if (next <= 0) {
          audioRef.current.pause();
          if (fadeRef.current != null) {
            window.clearInterval(fadeRef.current);
            fadeRef.current = null;
          }
        }
      }, FADE_MS / FADE_STEPS);
    }

    return () => {
      if (fadeRef.current != null) {
        window.clearInterval(fadeRef.current);
        fadeRef.current = null;
      }
    };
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
              if (!next && playing) {
                audio.volume = TARGET_VOLUME;
                void audio.play().catch(() => undefined);
              }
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
