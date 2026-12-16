import "server-only";
import { MEDIA_LIMITS, type AllowedImageType } from "@/lib/retention";

/** Detects the real image type from the file's magic bytes, ignoring any claimed type. */
export function sniffImageType(buffer: Buffer): AllowedImageType | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "image/png";
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export interface ProcessedImage {
  full: Buffer;
  small: Buffer;
  width: number;
  height: number;
}

export class ImageRejectedError extends Error {
  override name = "ImageRejectedError";
}

const FULL_EDGE = 1600;
const SMALL_EDGE = 800;

/**
 * Verifies and re-encodes an uploaded photo: decodes it with pixel limits,
 * applies EXIF orientation, then re-encodes to WebP. Re-encoding drops all
 * metadata (EXIF including GPS, XMP, ICC comments).
 *
 * sharp is loaded lazily — Cloudflare Workers stubs native addons, so a static
 * import would crash every route that pulled this module in (including create gift).
 */
export async function processImage(input: Buffer, declaredType: string): Promise<ProcessedImage> {
  const detected = sniffImageType(input);
  if (!detected) throw new ImageRejectedError("That file isn't a JPEG, PNG or WebP image.");
  if (detected !== declaredType) throw new ImageRejectedError("The file's contents don't match its type.");

  let sharp: typeof import("sharp").default;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    throw new ImageRejectedError("Photo processing is unavailable on this server. Please try again later.");
  }

  let base: import("sharp").Sharp;
  try {
    base = sharp(input, { limitInputPixels: MEDIA_LIMITS.maxInputPixels, failOn: "error", pages: 1 }).rotate();
    const meta = await base.metadata();
    if (!meta.width || !meta.height) throw new ImageRejectedError("We couldn't read that image.");
  } catch (error) {
    if (error instanceof ImageRejectedError || (error instanceof Error && error.name === "ImageRejectedError")) {
      throw error;
    }
    throw new ImageRejectedError("We couldn't read that image. Please try a different photo.");
  }

  const encode = (edge: number, quality: number) =>
    base
      .clone()
      .resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true });

  try {
    const [full, small] = await Promise.all([encode(FULL_EDGE, 82), encode(SMALL_EDGE, 78)]);
    return { full: full.data, small: small.data, width: full.info.width, height: full.info.height };
  } catch {
    throw new ImageRejectedError("We couldn't process that image. Please try a different photo.");
  }
}
