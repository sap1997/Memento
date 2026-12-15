import type { PayuCheckoutParams } from "@/lib/gift-types";

/** POSTs the PayU Hosted Checkout form in the current window (full redirect). */
export function redirectToPayu(actionUrl: string, params: PayuCheckoutParams): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = actionUrl;
  form.acceptCharset = "UTF-8";
  form.enctype = "application/x-www-form-urlencoded";
  form.style.display = "none";
  // Post the same fields the server hashed (including empty udf2–udf5).
  for (const [name, value] of Object.entries(params)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}
