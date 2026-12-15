import { MEDIA_LIMITS, type AllowedImageType } from "@/lib/retention";

const isAllowed = (type: string): type is AllowedImageType =>
  (MEDIA_LIMITS.allowedTypes as readonly string[]).includes(type);

async function encode(bitmap: ImageBitmap, edge: number, quality: number): Promise<Blob | null> {
  const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/**
 * Returns an uploadable image. Photos already within limits are sent as-is
 * (the server re-encodes and strips metadata); large photos are downscaled in
 * the browser first so typical phone photos stay under the 5 MB limit.
 */
export async function prepareImage(file: File): Promise<{ blob: Blob; type: AllowedImageType }> {
  if (isAllowed(file.type) && file.size <= MEDIA_LIMITS.maxBytes) return { blob: file, type: file.type };

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(isAllowed(file.type) ? "We couldn't read that photo." : "Please choose a JPEG, PNG or WebP photo.");
  }
  try {
    for (const [edge, quality] of [
      [2400, 0.88],
      [1800, 0.8],
      [1400, 0.72],
    ] as const) {
      const blob = await encode(bitmap, edge, quality);
      if (blob && blob.size <= MEDIA_LIMITS.maxBytes) return { blob, type: "image/jpeg" };
    }
  } finally {
    bitmap.close();
  }
  throw new Error("That photo is too large. Please choose one under 5 MB.");
}

/** PUTs a file to a presigned URL, reporting progress (fetch can't report upload progress). */
export function uploadWithProgress(
  url: string,
  blob: Blob,
  headers: Record<string, string>,
  onProgress: (fraction: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [key, value] of Object.entries(headers)) xhr.setRequestHeader(key, value);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    xhr.send(blob);
  });
}
