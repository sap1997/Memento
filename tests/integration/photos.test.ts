import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { GET as storageGet, PUT as storagePut } from "@/app/api/dev/storage/[...key]/route";
import { DELETE as deletePhotoRoute } from "@/app/api/gifts/[id]/photos/[photoId]/route";
import { POST as presignRoute } from "@/app/api/gifts/[id]/photos/presign/route";
import { POST as finalizeRoute } from "@/app/api/gifts/[id]/photos/route";
import { PATCH as patchRoute } from "@/app/api/gifts/[id]/route";
import type { GiftPhotoView, PresignResponse, SenderGiftView } from "@/lib/gift-types";
import { services } from "@/lib/server/services";
import { jpegWithExif, pngImage, validGift } from "../support/fixtures";
import { call, data, setupLocalDrivers } from "./helpers";
import { createDraft, createPaidGift } from "./flow";

setupLocalDrivers();

async function presign(publicId: string, token: string | undefined, contentType: string, size: number) {
  return call(presignRoute, { method: "POST", token, params: { id: publicId }, body: { contentType, size } });
}

/** PUTs bytes to a presigned local-storage URL through the dev storage route. */
async function put(upload: PresignResponse, bytes: Buffer, contentType?: string) {
  const url = new URL(upload.uploadUrl, "https://wishora.test");
  const key = url.pathname.replace("/api/dev/storage/", "").split("/");
  return call(storagePut, {
    method: "PUT",
    url: url.toString(),
    rawBody: new Uint8Array(bytes),
    headers: { "content-type": contentType ?? upload.uploadHeaders["content-type"]! },
    params: { key },
  });
}

async function upload(publicId: string, token: string, bytes: Buffer, type = "image/jpeg") {
  const signed = data<PresignResponse>(await presign(publicId, token, type, bytes.byteLength));
  expect((await put(signed, bytes)).status).toBe(200);
  return call(finalizeRoute, { method: "POST", token, params: { id: publicId }, body: { uploadToken: signed.uploadToken } });
}

describe("photo uploads", () => {
  it("verifies, strips EXIF and stores a resized WebP", async () => {
    const draft = await createDraft();
    const original = await jpegWithExif(2400, 1800);
    expect((await sharp(original).metadata()).exif).toBeDefined();

    const res = await upload(draft.publicId, draft.editToken, original);
    expect(res.status).toBe(201);
    const photo = data<GiftPhotoView>(res);
    expect(photo.width).toBe(1600);
    expect(photo.height).toBe(1200);
    expect(photo.src).toMatch(/^\/api\/dev\/storage\/gifts\/.+\.webp\?exp=\d+&sig=[a-f0-9]{64}$/);
    expect(photo.srcSet).toContain("800w");

    const [record] = await services().store.listPhotos((await services().store.getGiftByPublicId(draft.publicId))!.id);
    const stored = await services().storage.get(record!.r2Key, 10_000_000);
    const meta = await sharp(stored!).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.exif).toBeUndefined();
    expect(stored!.includes(Buffer.from("WishoraTestCam"))).toBe(false);
    expect(stored!.includes(Buffer.from("secret-owner"))).toBe(false);

    const tmp = await services().storage.list("tmp/");
    expect(tmp).toHaveLength(0);
  });

  it("serves photos only through valid, unexpired signatures", async () => {
    const draft = await createDraft();
    const photo = data<GiftPhotoView>(await upload(draft.publicId, draft.editToken, await pngImage(), "image/png"));
    const url = new URL(photo.src!, "https://wishora.test");
    const key = url.pathname.replace("/api/dev/storage/", "").split("/");
    expect((await call(storageGet, { url: url.toString(), params: { key } })).status).toBe(200);

    const tampered = new URL(url);
    tampered.searchParams.set("sig", "0".repeat(64));
    expect((await call(storageGet, { url: tampered.toString(), params: { key } })).status).toBe(403);

    const expired = new URL(url);
    expired.searchParams.set("exp", "1000");
    expect((await call(storageGet, { url: expired.toString(), params: { key } })).status).toBe(403);
  });

  it("requires the gift's own edit token", async () => {
    const a = await createDraft();
    const b = await createDraft();
    expect((await presign(a.publicId, undefined, "image/jpeg", 1000)).status).toBe(404);
    expect((await presign(a.publicId, b.editToken, "image/jpeg", 1000)).status).toBe(404);

    const signed = data<PresignResponse>(await presign(a.publicId, a.editToken, "image/jpeg", 1000));
    const crossGift = await call(finalizeRoute, {
      method: "POST",
      token: b.editToken,
      params: { id: b.publicId },
      body: { uploadToken: signed.uploadToken },
    });
    expect(crossGift.status).toBe(403);

    const forgedToken = signed.uploadToken.replace(/.$/, (c) => (c === "a" ? "b" : "a"));
    const forged = await call(finalizeRoute, { method: "POST", token: a.editToken, params: { id: a.publicId }, body: { uploadToken: forgedToken } });
    expect(forged.status).toBe(403);
  });

  it("enforces type, size and package limits server-side", async () => {
    const draft = await createDraft();
    expect((await presign(draft.publicId, draft.editToken, "image/gif", 1000)).status).toBe(422);
    expect((await presign(draft.publicId, draft.editToken, "image/jpeg", 5 * 1024 * 1024 + 1)).status).toBe(422);

    const mini = await createDraft({ package: "mini" });
    const miniRes = await presign(mini.publicId, mini.editToken, "image/jpeg", 1000);
    expect(miniRes.status).toBe(409);
    expect(miniRes.json.error?.code).toBe("photos_not_included");

    expect((await upload(draft.publicId, draft.editToken, await jpegWithExif(400, 300))).status).toBe(201);
    const second = await presign(draft.publicId, draft.editToken, "image/jpeg", 1000);
    expect(second.status).toBe(409);
    expect(second.json.error?.code).toBe("photo_limit");
  });

  it("rejects files whose contents aren't the declared image type", async () => {
    const draft = await createDraft({ package: "ultimate" });
    const notImage = Buffer.from("<script>alert(1)</script>".padEnd(2000, " "));
    const res = await upload(draft.publicId, draft.editToken, notImage);
    expect(res.status).toBe(422);
    expect(res.json.error?.code).toBe("invalid_image");

    const png = await pngImage();
    const mismatch = await upload(draft.publicId, draft.editToken, png, "image/jpeg");
    expect(mismatch.status).toBe(422);
  });

  it("refuses an upload whose size differs from the signed size", async () => {
    const draft = await createDraft();
    const bytes = await pngImage();
    const signed = data<PresignResponse>(await presign(draft.publicId, draft.editToken, "image/png", bytes.byteLength + 10));
    expect((await put(signed, bytes)).status).toBe(400);
    expect((await put(signed, bytes, "image/jpeg")).status).toBe(403);
  });

  it("lets the sender remove photos, and trims extras on a package downgrade", async () => {
    const draft = await createDraft({ package: "ultimate" });
    const photos: GiftPhotoView[] = [];
    for (let i = 0; i < 3; i++) {
      photos.push(data<GiftPhotoView>(await upload(draft.publicId, draft.editToken, await pngImage(300 + i, 300), "image/png")));
    }
    expect(photos.map((p) => p.position)).toEqual([0, 1, 2]);

    const del = await call(deletePhotoRoute, { method: "DELETE", token: draft.editToken, params: { id: draft.publicId, photoId: photos[1]!.id } });
    expect(del.status).toBe(200);

    const view = data<SenderGiftView>(
      await call(patchRoute, { method: "PATCH", token: draft.editToken, params: { id: draft.publicId }, body: { ...validGift, package: "premium" } }),
    );
    expect(view.photos).toHaveLength(1);
    expect(view.photos[0]!.id).toBe(photos[0]!.id);
  });

  it("locks photos once the gift is paid", async () => {
    const gift = await createPaidGift();
    const res = await presign(gift.publicId, gift.editToken, "image/jpeg", 1000);
    expect(res.status).toBe(409);
    expect(res.json.error?.code).toBe("not_editable");
  });
});
