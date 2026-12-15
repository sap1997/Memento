"use client";

import { ImagePlus, Loader2, ShieldCheck, X } from "lucide-react";
import { useId, useState } from "react";
import { GiftPhoto } from "@/components/experience/GiftPhoto";
import { api, ClientApiError } from "@/lib/client/api";
import { prepareImage, uploadWithProgress } from "@/lib/client/image";
import { cn } from "@/lib/cn";
import type { GiftPhotoView, PresignResponse } from "@/lib/gift-types";
import type { GiftPackage } from "@/lib/packages";

export interface Draft {
  publicId: string;
  editToken: string;
}

interface PhotoUploaderProps {
  pkg: GiftPackage;
  photos: GiftPhotoView[];
  onPhotosChange: (update: (photos: GiftPhotoView[]) => GiftPhotoView[]) => void;
  /** Creates or saves the draft so photos can be attached to it. */
  ensureDraft: () => Promise<Draft | null>;
  onBusyChange: (busy: boolean) => void;
}

interface Pending {
  key: string;
  name: string;
  progress: number;
}

export function PhotoUploader({ pkg, photos, onPhotosChange, ensureDraft, onBusyChange }: PhotoUploaderProps) {
  const inputId = useId();
  const [pending, setPending] = useState<Pending[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const max = pkg.limits.maxPhotos;
  const remaining = max - photos.length - pending.length;

  const uploadOne = async (file: File, draft: Draft, key: string) => {
    const { blob, type } = await prepareImage(file);
    const presign = await api<PresignResponse>(`/api/gifts/${draft.publicId}/photos/presign`, {
      method: "POST",
      token: draft.editToken,
      body: { contentType: type, size: blob.size },
    });
    await uploadWithProgress(presign.uploadUrl, blob, presign.uploadHeaders, (fraction) =>
      setPending((list) => list.map((p) => (p.key === key ? { ...p, progress: fraction * 0.9 } : p))),
    );
    const photo = await api<GiftPhotoView>(`/api/gifts/${draft.publicId}/photos`, {
      method: "POST",
      token: draft.editToken,
      body: { uploadToken: presign.uploadToken },
    });
    onPhotosChange((list) => [...list.filter((p) => p.id !== photo.id), photo].sort((a, b) => a.position - b.position));
  };

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const chosen = Array.from(files).slice(0, Math.max(0, remaining));
    if (files.length > chosen.length) {
      setError(`Your package includes up to ${max} photo${max === 1 ? "" : "s"}.`);
    }
    if (chosen.length === 0) return;

    const items = chosen.map((file, i) => ({ file, key: `${Date.now()}-${i}` }));
    setPending((list) => [...list, ...items.map(({ file, key }) => ({ key, name: file.name, progress: 0 }))]);
    onBusyChange(true);
    try {
      const draft = await ensureDraft();
      if (!draft) throw new Error("Please finish your message first.");
      for (const { file, key } of items) {
        try {
          await uploadOne(file, draft, key);
        } catch (err) {
          setError(err instanceof Error ? err.message : "That photo couldn't be uploaded.");
        } finally {
          setPending((list) => list.filter((p) => p.key !== key));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photos couldn't be uploaded.");
      setPending([]);
    } finally {
      onBusyChange(false);
    }
  };

  const remove = async (photo: GiftPhotoView) => {
    setError(null);
    setRemoving(photo.id);
    try {
      const draft = await ensureDraft();
      if (!draft) return;
      await api(`/api/gifts/${draft.publicId}/photos/${photo.id}`, { method: "DELETE", token: draft.editToken });
      onPhotosChange((list) => list.filter((p) => p.id !== photo.id));
    } catch (err) {
      if (err instanceof ClientApiError && err.status === 404) onPhotosChange((list) => list.filter((p) => p.id !== photo.id));
      else setError(err instanceof Error ? err.message : "That photo couldn't be removed.");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-7">
      <ul className={cn("grid gap-4", max === 1 ? "max-w-xs grid-cols-1" : "grid-cols-2 sm:grid-cols-3")}>
        {photos.map((photo, index) => (
          <li key={photo.id} className="relative aspect-square overflow-hidden rounded-card bg-plum-50 ring-1 ring-line">
            <GiftPhoto photo={photo} alt={`Your photo ${index + 1}`} sizes="(min-width: 640px) 200px, 45vw" />
            <button
              type="button"
              onClick={() => remove(photo)}
              disabled={removing === photo.id}
              className="absolute top-2 right-2 grid size-10 place-items-center rounded-full bg-white/92 text-plum-900 shadow-soft hover:bg-white disabled:opacity-60"
              aria-label={`Remove photo ${index + 1}`}
            >
              {removing === photo.id ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <X className="size-4" strokeWidth={2.6} aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
        {pending.map((item) => (
          <li
            key={item.key}
            className="grid aspect-square place-items-center rounded-card bg-plum-50 p-4 text-center ring-1 ring-line"
            aria-live="polite"
          >
            <div className="w-full">
              <Loader2 className="mx-auto size-6 animate-spin text-plum-700" aria-hidden="true" />
              <p className="mt-2 truncate text-xs text-ink-muted">Uploading {item.name}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white" aria-hidden="true">
                <div className="h-full rounded-full bg-plum-700 transition-[width]" style={{ width: `${Math.round(item.progress * 100)}%` }} />
              </div>
            </div>
          </li>
        ))}
        {remaining > 0 ? (
          <li>
            <label
              htmlFor={inputId}
              className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-plum-200 bg-ivory-50 p-4 text-center transition-colors hover:border-plum-400 hover:bg-white has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-plum-600"
            >
              <ImagePlus className="size-7 text-coral-700" aria-hidden="true" />
              <span className="text-sm font-bold text-plum-900">{photos.length === 0 ? "Add a photo" : "Add another"}</span>
              <span className="text-xs text-ink-muted">
                {remaining} of {max} left
              </span>
              <input
                id={inputId}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple={remaining > 1}
                className="sr-only"
                aria-label={photos.length === 0 ? "Add a photo" : "Add another photo"}
                onChange={(event) => {
                  void onFiles(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          </li>
        ) : null}
      </ul>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-bold text-coral-700">
          {error}
        </p>
      ) : null}

      <p className="mt-5 flex gap-2 text-sm text-ink-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-plum-700" aria-hidden="true" />
        <span>
          JPEG, PNG or WebP up to 5 MB. We remove location and camera details from every photo, store it privately and
          only show it through expiring links.
        </span>
      </p>
    </div>
  );
}
