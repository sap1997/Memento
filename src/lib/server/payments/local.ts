import "server-only";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { withJsonFile } from "../json-file";
import type { Order, Payment, PaymentProvider } from "./types";

interface Ledger {
  orders: Record<string, Order & { notes: Record<string, string> }>;
  payments: Record<string, Payment & { refunded?: boolean }>;
}

const empty = (): Ledger => ({ orders: {}, payments: {} });
const rid = (prefix: string) => `${prefix}_${randomBytes(10).toString("base64url").replace(/[-_]/g, "x")}`;

/**
 * Simulated payment gateway for local development and automated tests. It is
 * NOT connected to Razorpay and never moves money. It mirrors the parts of the
 * Razorpay API Wishora uses so the full purchase flow can be exercised.
 */
export class LocalPaymentProvider implements PaymentProvider {
  readonly kind = "local" as const;
  private readonly file: string;

  constructor(dir: string, readonly keyId: string) {
    this.file = path.join(dir, "payments.json");
  }

  createOrder(input: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<Order> {
    return withJsonFile(this.file, empty, (ledger) => {
      const order = { id: rid("order_local"), amount: input.amountPaise, currency: "INR", status: "created", notes: input.notes };
      ledger.orders[order.id] = order;
      return { id: order.id, amount: order.amount, currency: order.currency, status: order.status };
    });
  }

  getOrder(orderId: string): Promise<Order | null> {
    return withJsonFile(this.file, empty, (ledger) => ledger.orders[orderId] ?? null, false);
  }

  /** Simulates a customer completing (or failing) checkout for an order. */
  simulatePayment(input: { orderId: string; outcome: "success" | "failure"; email?: string; contact?: string }): Promise<Payment | null> {
    return withJsonFile(this.file, empty, (ledger) => {
      const order = ledger.orders[input.orderId];
      if (!order) return null;
      const payment: Payment = {
        id: rid("pay_local"),
        orderId: order.id,
        amount: order.amount,
        currency: "INR",
        status: input.outcome === "success" ? "captured" : "failed",
        email: input.email ?? "test@example.com",
        contact: input.contact ?? "+919999999999",
        createdAt: Math.floor(Date.now() / 1000),
      };
      ledger.payments[payment.id] = payment;
      if (payment.status === "captured") order.status = "paid";
      return payment;
    });
  }

  fetchPayment(paymentId: string): Promise<Payment | null> {
    return withJsonFile(this.file, empty, (ledger) => ledger.payments[paymentId] ?? null, false);
  }

  fetchOrderPayments(orderId: string): Promise<Payment[]> {
    return withJsonFile(this.file, empty, (ledger) => Object.values(ledger.payments).filter((p) => p.orderId === orderId), false);
  }

  capturePayment(paymentId: string): Promise<Payment> {
    return withJsonFile(this.file, empty, (ledger) => {
      const payment = ledger.payments[paymentId];
      if (!payment) throw new Error("Unknown payment");
      if (payment.status === "authorized") payment.status = "captured";
      return payment;
    });
  }

  refundPayment(paymentId: string): Promise<void> {
    return withJsonFile(this.file, empty, (ledger) => {
      const payment = ledger.payments[paymentId];
      if (payment) payment.status = "refunded";
    });
  }
}
