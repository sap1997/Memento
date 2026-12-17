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
 * Always re-encodes via canvas so EXIF/GPS is stripped in the browser.
 * Needed on Cloudflare Workers where the server cannot run sharp.
 * Large photos are downscaled until they fit under the 5 MB upload limit.
 */
export async function prepareImage(file: File): Promise<{ blob: Blob; type: AllowedImageType }> {
  if (!isAllowed(file.type)) {
    throw new Error("Please choose a JPEG, PNG or WebP photo.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("We couldn't read that photo.");
  }
  try {
    for (const [edge, quality] of [
      [1600, 0.85],
      [1400, 0.8],
      [1200, 0.75],
      [1000, 0.7],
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
