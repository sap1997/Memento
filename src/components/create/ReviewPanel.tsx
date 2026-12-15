import { Check, FlaskConical, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { OccasionIcon } from "@/components/icons/OccasionIcon";
import type { BuilderState } from "@/lib/builder";
import type { CreateStep } from "@/lib/create-flow";
import { formatPaise } from "@/lib/format";
import { allowsSinceDate } from "@/lib/gift-schema";
import { getMusicTrack } from "@/lib/music";
import { REVEAL_STYLES, type Occasion } from "@/lib/occasions";
import { allFeatures, type GiftPackage } from "@/lib/packages";
import { localInputToIso } from "@/lib/unlock";

export type PaymentMode = "payu" | "payu-test" | "razorpay" | "razorpay-test" | "local" | "unavailable";

interface ReviewPanelProps {
  occasion: Occasion;
  pkg: GiftPackage;
  state: BuilderState;
  photoCount: number;
  paymentMode: PaymentMode;
  onEdit: (step: CreateStep) => void;
  /** Payment status message (errors, cancellations). */
  notice?: { tone: "error" | "info"; text: string } | null;
}

function Row({
  label,
  children,
  editLabel,
  onEdit,
  icon,
}: {
  label: string;
  children: ReactNode;
  editLabel: string;
  onEdit: () => void;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 p-5">
      {icon}
      <div className="min-w-0 flex-1">
        <dt className="text-xs font-bold tracking-[0.12em] text-ink-muted uppercase">{label}</dt>
        <dd className="mt-0.5 text-plum-900">{children}</dd>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 rounded-full px-3 py-1.5 text-sm font-bold text-coral-700 hover:bg-blush-50"
      >
        Change<span className="sr-only"> {editLabel}</span>
      </button>
    </div>
  );
}

const fmtDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function ReviewPanel({ occasion, pkg, state, photoCount, paymentMode, onEdit, notice }: ReviewPanelProps) {
  const style = state.revealStyle ?? occasion.defaultReveal;
  const unlockIso = pkg.limits.scheduledUnlock && state.scheduleMode === "later" ? localInputToIso(state.unlockAt) : null;
  const showSince = allowsSinceDate(occasion.id, pkg.id) && state.sinceDate;

  return (
    <div className="space-y-5">
      {paymentMode === "local" || paymentMode === "razorpay-test" || paymentMode === "payu-test" ? (
        <div role="note" className="flex gap-3 rounded-card bg-gold-200/70 p-4 text-sm text-plum-900 ring-1 ring-gold-400/50">
          <FlaskConical className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>
            <span className="font-bold">Test mode.</span>{" "}
            {paymentMode === "local"
              ? "A live gateway isn't connected, so checkout is simulated. No real money is charged."
              : paymentMode === "payu-test"
                ? "PayU is in test mode. Use PayU test cards / UPI — no real money is charged."
                : "Razorpay is in test mode. Use Razorpay's test cards or UPI IDs — no real money is charged."}
          </p>
        </div>
      ) : null}
      {paymentMode === "unavailable" ? (
        <div role="alert" className="rounded-card bg-blush-100 p-4 text-sm font-bold text-coral-700">
          Payments are temporarily unavailable. Your surprise is saved — please try again a little later.
        </div>
      ) : null}

      <dl className="divide-y divide-line rounded-panel bg-white ring-1 ring-line">
        <Row
          label="Occasion"
          editLabel="occasion"
          onEdit={() => onEdit("occasion")}
          icon={
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blush-100 text-coral-700 [--icon-fill:transparent]">
              <OccasionIcon occasion={occasion.id} className="size-6" />
            </span>
          }
        >
          <span className="font-display text-xl">{occasion.name}</span>
        </Row>
        <Row
          label="Package"
          editLabel="package"
          onEdit={() => onEdit("package")}
          icon={
            <span className="grid h-11 min-w-11 shrink-0 place-items-center rounded-2xl bg-plum-50 px-2 font-display text-[0.9375rem] text-plum-800">
              {formatPaise(pkg.pricePaise)}
            </span>
          }
        >
          <span className="font-display text-xl">{pkg.name}</span>
        </Row>
        <Row label="Reveal" editLabel="reveal" onEdit={() => onEdit("style")}>
          <span className="font-display text-lg">{REVEAL_STYLES[style].name}</span>
        </Row>
        <Row label="For / From" editLabel="names and message" onEdit={() => onEdit("details")}>
          <span className="font-bold">{state.recipientName}</span>
          <span className="text-ink-muted"> from </span>
          <span className="font-bold">{state.senderName}</span>
          <span className="mt-1.5 line-clamp-3 block text-sm whitespace-pre-line text-ink-muted">{state.message}</span>
          {style === "letter" && state.finalQuestion.trim() ? (
            <span className="mt-1.5 block text-sm text-ink-muted">
              Final question: <span className="text-plum-900">{state.finalQuestion}</span>
            </span>
          ) : null}
          {showSince ? (
            <span className="mt-1.5 block text-sm text-ink-muted">
              {occasion.sinceLabel ?? "Together since"} {fmtDate.format(new Date(`${state.sinceDate}T00:00:00Z`))}
            </span>
          ) : null}
        </Row>
        {pkg.limits.maxPhotos > 0 ? (
          <Row label="Photos" editLabel="photos" onEdit={() => onEdit("photos")}>
            {photoCount === 0 ? "No photos added" : `${photoCount} of ${pkg.limits.maxPhotos} added`}
          </Row>
        ) : null}
        {pkg.limits.ambientMusic ? (
          <Row label="Music" editLabel="music" onEdit={() => onEdit("music")}>
            {state.musicTrackId
              ? getMusicTrack(state.musicTrackId).title
              : pkg.limits.customMusic
                ? "Custom song or none"
                : "No music"}
          </Row>
        ) : null}
        {pkg.limits.scheduledUnlock ? (
          <Row label="Unlocks" editLabel="unlock time" onEdit={() => onEdit("schedule")}>
            {unlockIso
              ? new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short" }).format(new Date(unlockIso))
              : "As soon as they open the link"}
          </Row>
        ) : null}
      </dl>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="rounded-panel bg-white p-5 ring-1 ring-line sm:p-6">
          <h2 className="text-lg text-plum-900">Included with {pkg.name}</h2>
          <ul className="mt-3 grid gap-2">
            {allFeatures(pkg.id).map((feature) => (
              <li key={feature} className="flex gap-2 text-sm text-ink">
                <Check className="mt-0.5 size-4 shrink-0 text-coral-700" strokeWidth={2.6} aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-panel bg-plum-900 p-6 text-ivory-50 sm:p-7">
          <p className="text-sm text-plum-200">Total · one-time payment</p>
          <p className="mt-1 font-display text-4xl">{formatPaise(pkg.pricePaise)}</p>
          <ul className="mt-5 space-y-3 text-[0.9375rem]">
            <li className="flex gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-coral-300" aria-hidden="true" />
              Secure checkout — UPI, cards and netbanking
            </li>
            <li className="flex gap-3">
              <Lock className="mt-0.5 size-5 shrink-0 text-coral-300" aria-hidden="true" />
              Your link is private and is created only after payment is confirmed
            </li>
          </ul>
          <p className="mt-5 text-xs text-plum-200">
            By paying you agree to our{" "}
            <Link href="/legal/terms" className="underline underline-offset-2 hover:text-white">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/legal/refunds" className="underline underline-offset-2 hover:text-white">
              Refund policy
            </Link>
            .
          </p>
        </div>
      </div>

      {notice ? (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={notice.tone === "error" ? "rounded-card bg-blush-100 p-4 text-sm font-bold text-coral-700" : "rounded-card bg-plum-50 p-4 text-sm text-plum-900"}
        >
          {notice.text}
        </p>
      ) : null}
    </div>
  );
}
