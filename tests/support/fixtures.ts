import sharp from "sharp";

/** A small JPEG carrying EXIF data (including GPS), to prove metadata is stripped. */
export async function jpegWithExif(width = 1200, height = 900): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 3, background: { r: 220, g: 120, b: 150 } } })
    .jpeg({ quality: 80 })
    .withExif({
      IFD0: { Make: "WishoraTestCam", Model: "Fixture 1", Copyright: "secret-owner" },
      IFD3: { GPSLatitudeRef: "N", GPSLatitude: "12/1 58/1 0/1", GPSLongitudeRef: "E", GPSLongitude: "77/1 35/1 0/1" },
    })
    .toBuffer();
}

export async function pngImage(width = 400, height = 400): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 4, background: { r: 30, g: 60, b: 200, alpha: 1 } } })
    .png()
    .toBuffer();
}

export const validGift = {
  occasion: "birthday",
  package: "premium",
  revealStyle: "gift",
  senderName: "Arjun",
  recipientName: "Riya",
  message: "Happy birthday! Blow out the candles — I already know what I wished for.",
} as const;
