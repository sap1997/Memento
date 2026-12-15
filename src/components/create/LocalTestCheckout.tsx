"use client";

import { FlaskConical, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/client/api";
import type { RazorpaySuccess } from "@/lib/client/razorpay";
import { formatPaise } from "@/lib/format";
import type { CheckoutSession } from "@/lib/gift-types";

export type LocalCheckoutResult =
  | { type: "success"; response: RazorpaySuccess }
  | { type: "failure"; description: string }
  | { type: "dismiss" };

interface SimulateResponse {
  status: "success" | "failed";
  response?: RazorpaySuccess;
  error?: { description: string };
}

interface LocalTestCheckoutProps {
  session: CheckoutSession | null;
  onResult: (result: LocalCheckoutResult) => void;
}

/**
 * Stand-in for the Razorpay Checkout modal when Razorpay keys aren't configured
 * (local development and automated tests). No money moves. The simulated
 * response is still verified by the server exactly like a real one.
 */
export function LocalTestCheckout({ session, onResult }: LocalTestCheckoutProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState<"success" | "failure" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (session && !dialog.open) dialog.showModal();
    if (!session && dialog.open) dialog.close();
  }, [session]);

  const simulate = async (outcome: "success" | "failure") => {
    if (!session) return;
    setBusy(outcome);
    setError(null);
    try {
      const result = await api<SimulateResponse>("/api/dev/payments/simulate", {
        method: "POST",
        body: { orderId: session.orderId, outcome },
      });
      if (result.status === "success" && result.response) onResult({ type: "success", response: result.response });
      else onResult({ type: "failure", description: result.error?.description ?? "Test payment declined." });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Test checkout failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="test-checkout-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onResult({ type: "dismiss" });
      }}
      className="m-auto w-[min(92vw,26rem)] rounded-panel bg-white p-0 text-ink shadow-object backdrop:bg-[rgb(20_8_18/0.6)] backdrop:backdrop-blur-sm"
    >
      {session ? (
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-gold-200 px-2.5 py-1 text-xs font-bold tracking-wide text-plum-900 uppercase">
                <FlaskConical className="size-3.5" aria-hidden="true" />
                Test mode
              </p>
              <h2 id="test-checkout-title" className="mt-3 font-display text-2xl text-plum-900">
                Test checkout
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onResult({ type: "dismiss" })}
              disabled={busy !== null}
              className="grid size-10 place-items-center rounded-full hover:bg-plum-50"
              aria-label="Cancel payment"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            A live payment gateway isn&rsquo;t configured, so this simulated checkout is used instead. No real money is
            charged.
          </p>
          <div className="mt-5 rounded-card bg-ivory-100 p-4">
            <p className="text-sm text-ink-muted">{session.description}</p>
            <p className="mt-1 font-display text-3xl text-plum-900">{formatPaise(session.amountPaise)}</p>
            <p className="mt-1 font-mono text-xs break-all text-ink-subtle">{session.orderId}</p>
          </div>
          {error ? (
            <p role="alert" className="mt-4 text-sm font-bold text-coral-700">
              {error}
            </p>
          ) : null}
          <div className="mt-6 grid gap-3">
            <Button size="lg" onClick={() => simulate("success")} disabled={busy !== null}>
              {busy === "success" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Pay {formatPaise(session.amountPaise)} (test)
            </Button>
            <Button variant="secondary" onClick={() => simulate("failure")} disabled={busy !== null}>
              {busy === "failure" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Simulate a failed payment
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
