type ClientEvent =
  | { name: "package_selected"; package: string; occasion?: string }
  | { name: "share_clicked"; channel: "copy" | "whatsapp" | "native" | "preview"; publicId?: string };

/** Fire-and-forget analytics. Never blocks or breaks the UI. */
export function sendEvent(event: ClientEvent): void {
  postQuietly("/api/events", event);
}

export function sendGiftEvent(publicId: string, event: { type: "view"; owner?: boolean } | { type: "open" } | { type: "answer"; answer: "yes" | "no" }): void {
  postQuietly(`/api/gifts/${encodeURIComponent(publicId)}/events`, event);
}

function postQuietly(url: string, body: unknown) {
  try {
    void fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // ignore
  }
}
