"use client";

import { ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { OccasionIcon } from "@/components/icons/OccasionIcon";
import { Button } from "@/components/ui/Button";
import { api, ClientApiError } from "@/lib/client/api";
import { useVaultEntries } from "@/lib/client/use-vault";
import { cn } from "@/lib/cn";
import { OCCASIONS } from "@/lib/occasions";
import { ShareActions } from "./ShareActions";

const inputClass = (invalid: boolean) =>
  cn(
    "mt-2 block h-13 w-full rounded-2xl border bg-white px-4 text-base text-ink focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12 focus:outline-none",
    invalid ? "border-coral-600" : "border-line",
  );

export function RecoverPanel() {
  const entries = useVaultEntries();
  const [paymentId, setPaymentId] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [found, setFound] = useState<{ publicId: string; shareUrl: string } | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    setFound(null);
    try {
      setFound(await api<{ publicId: string; shareUrl: string }>("/api/recover", { method: "POST", body: { paymentId, contact } }));
    } catch (error) {
      if (error instanceof ClientApiError && Object.keys(error.fields).length > 0) setErrors(error.fields);
      else setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      <section aria-labelledby="device-gifts" className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-7">
        <h2 id="device-gifts" className="text-xl text-plum-900">
          On this device
        </h2>
        {entries === null ? (
          <p className="mt-3 text-sm text-ink-muted">Checking…</p>
        ) : entries.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">No surprises were created in this browser.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {entries.map((entry) => (
              <li key={entry.publicId}>
                <Link href={`/s/${entry.publicId}`} className="flex items-center gap-4 py-3 hover:opacity-80">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blush-100 text-coral-700 [--icon-fill:transparent]">
                    <OccasionIcon occasion={entry.occasion} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-plum-900">For {entry.recipientName}</span>
                    <span className="block text-sm text-ink-muted">
                      {OCCASIONS[entry.occasion]?.name ?? "Surprise"} · {entry.paid ? "Paid" : "Not paid yet"}
                    </span>
                  </span>
                  <ChevronRight className="size-5 text-ink-subtle" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recover-payment" className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-7">
        <h2 id="recover-payment" className="text-xl text-plum-900">
          Recover with your payment
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Use the payment ID from your receipt (Razorpay IDs start with &ldquo;pay_&rdquo;; PayU shows a numeric mihpayid) plus
          the email or phone you paid with — or, for PayU, the surprise ID from your create link.
        </p>
        <form onSubmit={submit} noValidate className="mt-5 grid gap-5">
          <div>
            <label htmlFor="recover-payment-id" className="text-[0.9375rem] font-bold text-plum-900">
              Payment ID
            </label>
            <input
              id="recover-payment-id"
              value={paymentId}
              onChange={(e) => setPaymentId(e.target.value)}
              placeholder="pay_… or PayU mihpayid"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(errors.paymentId)}
              aria-describedby={errors.paymentId ? "recover-payment-id-error" : undefined}
              className={inputClass(Boolean(errors.paymentId))}
            />
            {errors.paymentId ? (
              <p id="recover-payment-id-error" className="mt-2 text-sm font-bold text-coral-700">
                {errors.paymentId}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="recover-contact" className="text-[0.9375rem] font-bold text-plum-900">
              Email, phone, or surprise ID
            </label>
            <input
              id="recover-contact"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              autoComplete="email"
              aria-invalid={Boolean(errors.contact)}
              aria-describedby={errors.contact ? "recover-contact-error" : undefined}
              className={inputClass(Boolean(errors.contact))}
            />
            {errors.contact ? (
              <p id="recover-contact-error" className="mt-2 text-sm font-bold text-coral-700">
                {errors.contact}
              </p>
            ) : null}
          </div>
          <div>
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Find my surprise
            </Button>
          </div>
        </form>
        {message ? (
          <p role="alert" className="mt-5 rounded-card bg-blush-100 p-4 text-sm font-bold text-coral-700">
            {message}
          </p>
        ) : null}
        {found ? (
          <div className="mt-6 border-t border-line pt-6" role="status">
            <p className="mb-4 font-bold text-plum-900">Found it! Here&rsquo;s your link.</p>
            <ShareActions url={found.shareUrl} publicId={found.publicId} />
          </div>
        ) : null}
      </section>
    </div>
  );
}
