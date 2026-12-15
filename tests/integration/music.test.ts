import { describe, expect, it } from "vitest";
import { PUT as storagePut } from "@/app/api/dev/storage/[...key]/route";
import { GET as giftGetRoute, PATCH as patchRoute } from "@/app/api/gifts/[id]/route";
import { POST as musicPresignRoute } from "@/app/api/gifts/[id]/music/presign/route";
import { DELETE as musicDeleteRoute, POST as musicFinalizeRoute } from "@/app/api/gifts/[id]/music/route";
import type { GiftMusicView, GiftRenderData, PresignResponse, SenderGiftView } from "@/lib/gift-types";
import { services } from "@/lib/server/services";
import { call, data, setupLocalDrivers } from "./helpers";
import { confirm, createDraft, simulatePayment, startCheckout } from "./flow";

setupLocalDrivers();

/** Tiny buffer that passes the MPEG/ID3 sniff used by finalizeAudio. */
function fakeMp3(size = 2048): Buffer {
  const buf = Buffer.alloc(size, 0);
  buf.write("ID3", 0);
  return buf;
}

async function put(upload: PresignResponse, bytes: Buffer) {
  const url = new URL(upload.uploadUrl, "https://wishora.test");
  const key = url.pathname.replace("/api/dev/storage/", "").split("/");
  return call(storagePut, {
    method: "PUT",
    url: url.toString(),
    rawBody: new Uint8Array(bytes),
    headers: { "content-type": upload.uploadHeaders["content-type"]! },
    params: { key },
  });
}

async function uploadMusic(publicId: string, token: string, bytes = fakeMp3()) {
  const signed = data<PresignResponse>(
    await call(musicPresignRoute, {
      method: "POST",
      token,
      params: { id: publicId },
      body: { contentType: "audio/mpeg", size: bytes.byteLength },
    }),
  );
  expect((await put(signed, bytes)).status).toBe(200);
  return call(musicFinalizeRoute, {
    method: "POST",
    token,
    params: { id: publicId },
    body: { uploadToken: signed.uploadToken },
  });
}

describe("custom music uploads", () => {
  it("rejects custom music on Premium", async () => {
    const draft = await createDraft({ package: "premium", musicTrackId: "soft-piano" });
    const res = await call(musicPresignRoute, {
      method: "POST",
      token: draft.editToken,
      params: { id: draft.publicId },
      body: { contentType: "audio/mpeg", size: 1000 },
    });
    expect(res.status).toBe(409);
    expect(res.json.error?.code).toBe("music_not_included");
  });

  it("stores Ultimate custom audio and exposes it only after payment", async () => {
    const draft = await createDraft({ package: "ultimate", musicTrackId: null });
    const res = await uploadMusic(draft.publicId, draft.editToken);
    expect(res.status).toBe(201);
    const music = data<GiftMusicView>(res);
    expect(music.kind).toBe("custom");
    expect(music.src).toMatch(/\.m4a\?/);

    const sender = data<SenderGiftView>(
      await call(giftGetRoute, { token: draft.editToken, params: { id: draft.publicId } }),
    );
    expect(sender.hasCustomMusic).toBe(true);
    expect(sender.music?.kind).toBe("custom");

    expect((await call(giftGetRoute, { params: { id: draft.publicId } })).status).toBe(404);

    const session = await startCheckout(draft.publicId, draft.editToken);
    const { response } = await simulatePayment(session.orderId);
    expect((await confirm(draft.publicId, draft.editToken, response)).status).toBe(200);

    const paid = data<{ locked: false; gift: GiftRenderData }>(
      await call(giftGetRoute, { params: { id: draft.publicId } }),
    );
    expect(paid.locked).toBe(false);
    expect(paid.gift.music?.kind).toBe("custom");
    expect(paid.gift.music?.src).toBeTruthy();
  });

  it("keeps curated music on the recipient payload after payment", async () => {
    const draft = await createDraft({ package: "premium", musicTrackId: "festive-glow", occasion: "christmas" });
    const session = await startCheckout(draft.publicId, draft.editToken);
    const { response } = await simulatePayment(session.orderId);
    expect((await confirm(draft.publicId, draft.editToken, response)).status).toBe(200);

    const body = data<{ locked: false; gift: GiftRenderData }>(
      await call(giftGetRoute, { params: { id: draft.publicId } }),
    );
    expect(body.gift.music).toMatchObject({ kind: "curated", trackId: "festive-glow" });
  });

  it("clears custom music when switching to a curated track", async () => {
    const draft = await createDraft({ package: "ultimate", musicTrackId: null });
    expect((await uploadMusic(draft.publicId, draft.editToken)).status).toBe(201);
    expect((await services().store.getGiftByPublicId(draft.publicId))?.musicR2Key).toBeTruthy();

    const patched = await call(patchRoute, {
      method: "PATCH",
      token: draft.editToken,
      params: { id: draft.publicId },
      body: {
        occasion: "birthday",
        package: "ultimate",
        revealStyle: "gift",
        senderName: "Arjun",
        recipientName: "Riya",
        message: "Happy birthday with a soundtrack for you today.",
        musicTrackId: "golden-light",
      },
    });
    expect(patched.status).toBe(200);
    const view = data<SenderGiftView>(patched);
    expect(view.music?.kind).toBe("curated");
    expect(view.hasCustomMusic).toBe(false);
    expect((await services().store.getGiftByPublicId(draft.publicId))?.musicR2Key).toBeNull();
  });

  it("allows deleting custom music", async () => {
    const draft = await createDraft({ package: "ultimate", musicTrackId: null });
    expect((await uploadMusic(draft.publicId, draft.editToken)).status).toBe(201);
    expect(
      (
        await call(musicDeleteRoute, {
          method: "DELETE",
          token: draft.editToken,
          params: { id: draft.publicId },
        })
      ).status,
    ).toBe(200);
    expect((await services().store.getGiftByPublicId(draft.publicId))?.musicR2Key).toBeNull();
  });
});
