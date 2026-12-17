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
  contentType: "image/jpeg" | "image/png" | "image/webp";
}

export class ImageRejectedError extends Error {
  override name = "ImageRejectedError";
}

const FULL_EDGE = 1600;
const SMALL_EDGE = 800;

function readUInt16BE(buffer: Buffer, offset: number): number {
  return (buffer[offset]! << 8) | buffer[offset + 1]!;
}

/** Lightweight dimension reads for the Workers path (no native decoder). */
export function readImageSize(buffer: Buffer, type: AllowedImageType): { width: number; height: number } | null {
  try {
    if (type === "image/jpeg") {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) return null;
        const marker = buffer[offset + 1]!;
        offset += 2;
        if (marker === 0xd8 || marker === 0xd9) continue;
        if (offset + 2 > buffer.length) return null;
        const size = readUInt16BE(buffer, offset);
        if (size < 2) return null;
        // SOF0–SOF3, SOF5–SOF7, SOF9–SOF11, SOF13–SOF15
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          if (offset + 7 >= buffer.length) return null;
          return { height: readUInt16BE(buffer, offset + 3), width: readUInt16BE(buffer, offset + 5) };
        }
        offset += size;
      }
      return null;
    }

    if (type === "image/png") {
      if (buffer.length < 24) return null;
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }

    // WebP: RIFF....WEBP then VP8 / VP8L / VP8X
    if (buffer.length < 30) return null;
    const chunk = buffer.subarray(12, 16).toString("ascii");
    if (chunk === "VP8X" && buffer.length >= 30) {
      const width = 1 + buffer[24]! + (buffer[25]! << 8) + (buffer[26]! << 16);
      const height = 1 + buffer[27]! + (buffer[28]! << 8) + (buffer[29]! << 16);
      return { width, height };
    }
    if (chunk === "VP8L" && buffer.length >= 25) {
      const bits = buffer[21]! | (buffer[22]! << 8) | (buffer[23]! << 16) | (buffer[24]! << 24);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8 " && buffer.length >= 30) {
      return { width: buffer[26]! | (buffer[27]! << 8), height: buffer[28]! | (buffer[29]! << 8) };
    }
    return null;
  } catch {
    return null;
  }
}

async function processWithSharp(input: Buffer): Promise<ProcessedImage> {
  const sharp = (await import("sharp")).default;
  const base = sharp(input, { limitInputPixels: MEDIA_LIMITS.maxInputPixels, failOn: "error", pages: 1 }).rotate();
  const meta = await base.metadata();
  if (!meta.width || !meta.height) throw new ImageRejectedError("We couldn't read that image.");

  const encode = (edge: number, quality: number) =>
    base
      .clone()
      .resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true });

  const [full, small] = await Promise.all([encode(FULL_EDGE, 82), encode(SMALL_EDGE, 78)]);
  return {
    full: full.data,
    small: small.data,
    width: full.info.width,
    height: full.info.height,
    contentType: "image/webp",
  };
}

/**
 * Cloudflare Workers cannot run sharp (native addon). The browser already
 * re-encodes uploads via canvas (stripping EXIF); here we only validate and
 * store. Thumbnails reuse the full buffer until a WASM pipeline is added.
 */
function processWithoutSharp(input: Buffer, type: AllowedImageType): ProcessedImage {
  const size = readImageSize(input, type);
  if (!size || size.width < 1 || size.height < 1) {
    throw new ImageRejectedError("We couldn't read that image. Please try a different photo.");
  }
  if (size.width * size.height > MEDIA_LIMITS.maxInputPixels) {
    throw new ImageRejectedError("That photo is too large. Please choose a smaller one.");
  }
  return {
    full: input,
    small: input,
    width: size.width,
    height: size.height,
    contentType: type,
  };
}

/**
 * Verifies and (when possible) re-encodes an uploaded photo to WebP.
 * sharp is preferred on Node; Workers fall back to validation-only storage.
 */
export async function processImage(input: Buffer, declaredType: string): Promise<ProcessedImage> {
  const detected = sniffImageType(input);
  if (!detected) throw new ImageRejectedError("That file isn't a JPEG, PNG or WebP image.");
  if (detected !== declaredType) throw new ImageRejectedError("The file's contents don't match its type.");

  try {
    return await processWithSharp(input);
  } catch (error) {
    if (error instanceof ImageRejectedError || (error instanceof Error && error.name === "ImageRejectedError")) {
      throw error;
    }
    // MODULE_NOT_FOUND / native stub on Workers, or unexpected sharp failure → lite path.
    try {
      return processWithoutSharp(input, detected);
    } catch (liteError) {
      if (
        liteError instanceof ImageRejectedError ||
        (liteError instanceof Error && liteError.name === "ImageRejectedError")
      ) {
        throw liteError;
      }
      throw new ImageRejectedError("We couldn't process that image. Please try a different photo.");
    }
  }
}
