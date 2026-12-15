"use client";

import { X } from "lucide-react";
import { useRef, useState } from "react";
import { Polaroid } from "@/components/objects/Polaroid";
import { cn } from "@/lib/cn";
import type { GiftPhotoView } from "@/lib/gift-types";
import { GiftPhoto } from "./GiftPhoto";

interface PhotoGalleryProps {
  photos: GiftPhotoView[];
  recipientName: string;
}

const ROTATIONS = [-4, 3, -2, 4, -3];

/**
 * Remaining photos after the cover Polaroid.
 * Mobile: sideways snap-scroll (never justify-center — that clips overflow).
 * Desktop: wrapping grid so every photo stays on screen.
 */
export function PhotoGallery({ photos, recipientName }: PhotoGalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<GiftPhotoView | null>(null);

  const open = (photo: GiftPhotoView) => {
    setActive(photo);
    dialogRef.current?.showModal();
  };

  return (
    <section aria-label="Photo gallery" className="overflow-x-clip">
      {photos.length > 1 ? (
        <p className="mb-2 text-center text-sm font-bold text-(--occ-muted) md:hidden">Swipe for more photos</p>
      ) : null}
      <ul
        tabIndex={0}
        aria-label={photos.length > 1 ? "Photos — scroll sideways for more" : "Photos"}
        className={cn(
          "flex gap-5 py-6",
          // Mobile carousel: padding peeks the next frame; start-aligned so nothing is unreachable.
          "no-scrollbar -mx-6 snap-x snap-mandatory overflow-x-auto px-6",
          // Desktop: wrap into a centred grid — all Ultimate photos visible without sideways scroll.
          "md:mx-0 md:grid md:snap-none md:grid-cols-2 md:justify-items-center md:gap-6 md:overflow-visible md:px-0",
          photos.length >= 3 ? "lg:grid-cols-3" : null,
        )}
      >
        {photos.map((photo, index) => (
          <li
            key={photo.id}
            className="w-[min(64vw,15rem)] shrink-0 snap-center md:w-full md:max-w-[15rem]"
          >
            <button
              type="button"
              onClick={() => open(photo)}
              className="block w-full rounded-sm"
              aria-label={`View photo ${index + 1} of ${photos.length} larger`}
            >
              <Polaroid rotate={ROTATIONS[index % ROTATIONS.length]} tape={index % 2 === 0}>
                <GiftPhoto
                  photo={photo}
                  alt={`Photo ${index + 1} for ${recipientName}`}
                  sizes="(min-width: 768px) 240px, 64vw"
                />
              </Polaroid>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        aria-label="Photo"
        className="m-auto max-h-[92dvh] max-w-[min(92vw,44rem)] overflow-visible bg-transparent p-0 backdrop:bg-[rgb(20_8_18/0.82)] backdrop:backdrop-blur-sm"
      >
        {active ? (
          <div className="relative">
            <div className="overflow-hidden rounded-card bg-white p-2 shadow-object">
              <GiftPhoto photo={active} alt={`Photo for ${recipientName}`} sizes="92vw" eager />
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="absolute -top-4 -right-2 grid size-11 place-items-center rounded-full bg-white text-plum-900 shadow-lift"
              aria-label="Close photo"
            >
              <X className="size-5" strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
