import { handlePayuReturn } from "@/lib/server/payments/service";

export const runtime = "nodejs";

/** PayU Hosted Checkout success/failure browser return (surl & furl). */
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    return handlePayuReturn(form);
  } catch {
    return Response.redirect(new URL("/create?checkout=error", request.url), 303);
  }
}

/** Some PayU setups may GET-redirect; treat as a soft failure back to create. */
export async function GET(request: Request) {
  return Response.redirect(new URL("/create?checkout=cancelled", request.url), 303);
}
