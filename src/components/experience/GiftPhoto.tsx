import { PhotoScene } from "@/components/objects/PhotoScene";
import type { GiftPhotoView } from "@/lib/gift-types";

interface GiftPhotoProps {
  photo: GiftPhotoView;
  alt: string;
  sizes: string;
  eager?: boolean;
}

export function GiftPhoto({ photo, alt, sizes, eager = false }: GiftPhotoProps) {
  if (photo.illustration) {
    return <PhotoScene variant={photo.illustration} className="size-full" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- photos use short-lived signed URLs to private storage, which must not be cached by the image optimiser
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="size-full object-cover"
    />
  );
}
