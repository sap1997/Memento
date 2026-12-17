import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ImageRejectedError, processImage, sniffImageType } from "@/lib/server/images";
import { jpegWithExif, pngImage } from "../support/fixtures";

describe("sniffImageType", () => {
  it("detects real types from magic bytes", async () => {
    expect(sniffImageType(await jpegWithExif(10, 10))).toBe("image/jpeg");
    expect(sniffImageType(await pngImage(10, 10))).toBe("image/png");
    const webp = await sharp({ create: { width: 10, height: 10, channels: 3, background: "#fff" } }).webp().toBuffer();
    expect(sniffImageType(webp)).toBe("image/webp");
  });

  it("rejects other content", () => {
    expect(sniffImageType(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    expect(sniffImageType(Buffer.from("GIF89a"))).toBeNull();
    expect(sniffImageType(Buffer.alloc(0))).toBeNull();
  });
});

describe("processImage", () => {
  it("re-encodes to WebP, resizes and strips all metadata", async () => {
    const input = await jpegWithExif(2400, 1800);
    expect((await sharp(input).metadata()).exif).toBeDefined();

    const out = await processImage(input, "image/jpeg");
    expect(out.contentType).toBe("image/webp");
    const meta = await sharp(out.full).metadata();
    expect(meta.format).toBe("webp");
    expect([meta.width, meta.height]).toEqual([1600, 1200]);
    expect([out.width, out.height]).toEqual([1600, 1200]);
    expect(meta.exif).toBeUndefined();
    expect(meta.xmp).toBeUndefined();
    expect(out.full.includes(Buffer.from("WishoraTestCam"))).toBe(false);
    expect(out.full.includes(Buffer.from("secret-owner"))).toBe(false);

    const small = await sharp(out.small).metadata();
    expect(Math.max(small.width ?? 0, small.height ?? 0)).toBe(800);
  });

  it("does not enlarge small images", async () => {
    const out = await processImage(await pngImage(300, 200), "image/png");
    expect([out.width, out.height]).toEqual([300, 200]);
  });

  it("rejects mismatched, fake and corrupt files", async () => {
    await expect(processImage(await pngImage(10, 10), "image/jpeg")).rejects.toBeInstanceOf(ImageRejectedError);
    await expect(processImage(Buffer.from("not an image at all"), "image/png")).rejects.toBeInstanceOf(ImageRejectedError);
    const truncated = (await jpegWithExif(200, 200)).subarray(0, 120);
    await expect(processImage(truncated, "image/jpeg")).rejects.toBeInstanceOf(ImageRejectedError);
  });
});
