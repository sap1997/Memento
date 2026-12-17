import { handlePayuReturn } from "@/lib/server/payments/service";

/** PayU Hosted Checkout success/failure browser return (surl & furl). */
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    return await handlePayuReturn(form);
  } catch (error) {
    console.error("[wishora] PayU return route failed:", error);
    const url = new URL("/create?checkout=error", request.url);
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta http-equiv="refresh" content="0;url=${url.href}"/><title>Continuing…</title></head><body><p><a href="${url.href}">Continue to Wishora</a></p></body></html>`;
    return new Response(html, {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }
}

/** Some PayU setups may GET-redirect; treat as a soft failure back to create. */
export async function GET(request: Request) {
  return Response.redirect(new URL("/create?checkout=cancelled", request.url), 303);
}
