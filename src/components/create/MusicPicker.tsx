"use client";

import { Loader2, Music2, Pause, Play, Upload, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { api, ClientApiError } from "@/lib/client/api";
import { uploadWithProgress } from "@/lib/client/image";
import { cn } from "@/lib/cn";
import type { GiftMusicView, PresignResponse } from "@/lib/gift-types";
import { MUSIC_TRACK_LIST, type MusicTrackId } from "@/lib/music";
import type { GiftPackage } from "@/lib/packages";
import { AUDIO_LIMITS } from "@/lib/retention";
import type { Draft } from "./PhotoUploader";

interface MusicPickerProps {
  pkg: GiftPackage;
  trackId: MusicTrackId | null;
  customMusic: GiftMusicView | null;
  onTrackChange: (trackId: MusicTrackId | null) => void;
  onCustomChange: (music: GiftMusicView | null) => void;
  ensureDraft: () => Promise<Draft | null>;
  onBusyChange: (busy: boolean) => void;
}

export function MusicPicker({
  pkg,
  trackId,
  customMusic,
  onTrackChange,
  onCustomChange,
  ensureDraft,
  onBusyChange,
}: MusicPickerProps) {
  const inputId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [rights, setRights] = useState(false);
  const canUpload = pkg.limits.customMusic;

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const stopPreview = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPreviewId(null);
  };

  const togglePreview = async (id: string, src: string) => {
    if (previewId === id) {
      stopPreview();
      return;
    }
    stopPreview();
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.55;
    audioRef.current = audio;
    setPreviewId(id);
    try {
      await audio.play();
    } catch {
      setPreviewId(null);
      setError("Couldn't play a preview in this browser. Try another track after saving.");
    }
  };

  const selectTrack = (id: MusicTrackId | null) => {
    stopPreview();
    onTrackChange(id);
    if (id && customMusic) {
      void removeCustom();
    } else if (id) {
      onCustomChange(null);
    }
  };

  const removeCustom = async () => {
    setError(null);
    onBusyChange(true);
    try {
      const draft = await ensureDraft();
      if (!draft) return;
      await api(`/api/gifts/${draft.publicId}/music`, { method: "DELETE", token: draft.editToken });
      onCustomChange(null);
    } catch (err) {
      if (err instanceof ClientApiError && err.status === 404) onCustomChange(null);
      else setError(err instanceof Error ? err.message : "Couldn't remove that song.");
    } finally {
      onBusyChange(false);
    }
  };

  const onFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setError(null);
    if (!rights) {
      setError("Please confirm you have the rights to use this recording.");
      return;
    }
    if (!(AUDIO_LIMITS.allowedTypes as readonly string[]).includes(file.type)) {
      setError("Please upload an MP3 or M4A file.");
      return;
    }
    if (file.size > AUDIO_LIMITS.maxBytes) {
      setError("Audio can be up to 3 MB.");
      return;
    }

    stopPreview();
    setUploading(true);
    setProgress(0);
    onBusyChange(true);
    try {
      const draft = await ensureDraft();
      if (!draft) throw new Error("Please finish your message first.");
      const contentType = file.type as (typeof AUDIO_LIMITS.allowedTypes)[number];
      const presign = await api<PresignResponse>(`/api/gifts/${draft.publicId}/music/presign`, {
        method: "POST",
        token: draft.editToken,
        body: { contentType, size: file.size },
      });
      await uploadWithProgress(presign.uploadUrl, file, presign.uploadHeaders, (fraction) => setProgress(fraction * 0.9));
      const music = await api<GiftMusicView>(`/api/gifts/${draft.publicId}/music`, {
        method: "POST",
        token: draft.editToken,
        body: { uploadToken: presign.uploadToken },
      });
      onTrackChange(null);
      onCustomChange(music);
      setProgress(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That song couldn't be uploaded.");
    } finally {
      setUploading(false);
      onBusyChange(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-7">
        <p className="text-sm text-ink-muted">
          Music starts when they tap to open — soft loop with a mute control. Optional.
        </p>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          <li>
            <button
              type="button"
              onClick={() => selectTrack(null)}
              className={cn(
                "flex h-full w-full flex-col items-start rounded-card p-4 text-left ring-1 transition-shadow",
                !trackId && !customMusic
                  ? "bg-plum-50 ring-plum-700 shadow-soft"
                  : "bg-ivory-50 ring-line hover:ring-plum-300",
              )}
            >
              <span className="font-display text-lg text-plum-900">No music</span>
              <span className="mt-1 text-sm text-ink-muted">Silence — the reveal speaks for itself</span>
            </button>
          </li>
          {MUSIC_TRACK_LIST.map((track) => {
            const selected = !customMusic && trackId === track.id;
            const playing = previewId === track.id;
            return (
              <li key={track.id}>
                <div
                  className={cn(
                    "flex h-full flex-col rounded-card p-4 ring-1 transition-shadow",
                    selected ? "bg-plum-50 ring-plum-700 shadow-soft" : "bg-ivory-50 ring-line",
                  )}
                >
                  <button type="button" onClick={() => selectTrack(track.id)} className="flex-1 text-left">
                    <span className="font-display text-lg text-plum-900">{track.title}</span>
                    <span className="mt-1 block text-sm text-ink-muted">{track.mood}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void togglePreview(track.id, track.src)}
                    className="mt-3 inline-flex items-center gap-2 self-start rounded-full bg-white px-3 py-1.5 text-xs font-bold text-plum-800 ring-1 ring-line hover:bg-ivory-50"
                    aria-pressed={playing}
                  >
                    {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
                    {playing ? "Stop" : "Preview"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {canUpload ? (
        <div className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-plum-50 text-plum-800">
              <Music2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-xl text-plum-900">Or upload your song</h3>
              <p className="mt-1 text-sm text-ink-muted">Ultimate only · MP3 or M4A · up to 3 MB · replaces a library track</p>
            </div>
          </div>

          {customMusic ? (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-card bg-plum-50 px-4 py-3 ring-1 ring-plum-200">
              <div className="min-w-0">
                <p className="truncate font-bold text-plum-900">{customMusic.title}</p>
                <p className="text-xs text-ink-muted">Custom soundtrack attached</p>
              </div>
              <button
                type="button"
                onClick={() => void removeCustom()}
                className="grid size-10 place-items-center rounded-full bg-white text-plum-900 ring-1 ring-line"
                aria-label="Remove custom song"
              >
                <X className="size-4" strokeWidth={2.6} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <label className="mt-5 flex items-start gap-3 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={rights}
                  onChange={(e) => setRights(e.target.checked)}
                  className="mt-1 size-4 rounded border-line text-plum-800 focus:ring-plum-600"
                />
                <span>I own the rights to this recording, or have permission to use it in this private gift.</span>
              </label>
              <label
                htmlFor={inputId}
                className={cn(
                  "mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-plum-200 bg-ivory-50 px-4 py-8 text-center transition-colors hover:border-plum-400 hover:bg-white",
                  uploading && "pointer-events-none opacity-70",
                )}
              >
                {uploading ? (
                  <>
                    <Loader2 className="size-7 animate-spin text-plum-700" aria-hidden="true" />
                    <span className="text-sm font-bold text-plum-900">Uploading… {Math.round(progress * 100)}%</span>
                  </>
                ) : (
                  <>
                    <Upload className="size-7 text-gold-500" aria-hidden="true" />
                    <span className="text-sm font-bold text-plum-900">Choose an audio file</span>
                    <span className="text-xs text-ink-muted">MP3 or M4A</span>
                  </>
                )}
                <input
                  id={inputId}
                  type="file"
                  accept={AUDIO_LIMITS.allowedTypes.join(",")}
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    void onFile(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </>
          )}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm font-semibold text-coral-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
