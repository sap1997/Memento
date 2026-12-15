import "server-only";
import { hmacHex, verifyHmacHex } from "../crypto";

/** Razorpay Checkout response: HMAC-SHA256 of `order_id|payment_id` with the key secret. */
export function checkoutSignature(orderId: string, paymentId: string, keySecret: string): string {
  return hmacHex(keySecret, `${orderId}|${paymentId}`);
}

export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, keySecret: string): boolean {
  return verifyHmacHex(keySecret, `${orderId}|${paymentId}`, signature);
}

/** Razorpay webhooks: HMAC-SHA256 of the raw request body with the webhook secret. */
export function webhookSignature(rawBody: string, webhookSecret: string): string {
  return hmacHex(webhookSecret, rawBody);
}

export function verifyWebhookSignature(rawBody: string, signature: string | null, webhookSecret: string): boolean {
  return signature !== null && verifyHmacHex(webhookSecret, rawBody, signature);
}
