export type PaymentStatus = "created" | "authorized" | "captured" | "refunded" | "failed";

export interface Order {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

export interface Payment {
  id: string;
  orderId: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  email: string | null;
  contact: string | null;
  createdAt: number;
}

export interface PaymentProvider {
  readonly kind: "razorpay" | "payu" | "local";
  readonly keyId: string;
  createOrder(input: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<Order>;
  fetchPayment(paymentId: string): Promise<Payment | null>;
  fetchOrderPayments(orderId: string): Promise<Payment[]>;
  capturePayment(paymentId: string, amountPaise: number): Promise<Payment>;
  refundPayment(paymentId: string, notes: Record<string, string>): Promise<void>;
}
