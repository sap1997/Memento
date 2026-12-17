"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { CalendarClock, Eye, Heart, Loader2, MailOpen, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Burst } from "@/components/experience/Burst";
import { GiftBox } from "@/components/objects/GiftBox";
import { Button, ButtonLink } from "@/components/ui/Button";
import { api, ClientApiError } from "@/lib/client/api";
import { notifyVault, useVaultEntry } from "@/lib/client/use-vault";
import { vault } from "@/lib/client/vault";
import { formatCount } from "@/lib/format";
import type { SenderGiftView } from "@/lib/gift-types";
import { OCCASIONS } from "@/lib/occasions";
import { themeStyle } from "@/lib/theme";
import { ShareActions } from "./ShareActions";

type Load =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "error"; message: string }
  | { kind: "deleted" }
  | { kind: "ready"; gift: SenderGiftView };

const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeStyle: "short" });
const dateOnly = new Intl.DateTimeFormat("en-IN", { dateStyle: "long" });
const PENDING_POLL_MS = 3000;
const PAID_POLL_MS = 30_000;

/** The sender's page for one gift. Requires the edit token kept in this browser. */
export function SenderDashboard({ publicId }: { publicId: string }) {
  const entry = useVaultEntry(publicId);
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [pendingSince] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [deleting, setDeleting] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
  const token = entry?.editToken ?? null;

  useEffect(() => {
    const checkout = new URLSearchParams(window.location.search).get("checkout");
    if (!checkout) return;
    const messages: Record<string, string> = {
      paid: "Payment confirmed — your private link is ready.",
      pending: "Payment received — confirming with PayU. This page will update automatically.",
      failed: "Payment didn't go through. You can return to checkout and try again.",
      error: "We couldn't apply that payment automatically. If you were charged, use Recover with your payment ID.",
    };
    setCheckoutNotice(messages[checkout] ?? null);
    // PayU return never runs CreateFlow.finish(), so clear the in-progress builder
    // draft here — otherwise the next /create restores this paid gift.
    if (checkout === "paid" || checkout === "pending") {
      try {
        localStorage.removeItem("wishora:builder:v1");
      } catch {
        /* ignore */
      }
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("checkout");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
  }, []);

  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      if (!token) return;
      try {
        const gift = await api<SenderGiftView>(`/api/gifts/${publicId}`, { token, signal });
        setLoad({ kind: "ready", gift });
        if (gift.status === "paid") {
          vault.update(publicId, { paid: true });
          try {
            localStorage.removeItem("wishora:builder:v1");
          } catch {
            /* ignore */
          }
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (error instanceof ClientApiError && error.status === 404) setLoad({ kind: "missing" });
        else setLoad((l) => (l.kind === "ready" ? l : { kind: "error", message: error instanceof Error ? error.message : "Something went wrong." }));
      }
    },
    [publicId, token],
  );

  useEffect(() => {
    if (entry === undefined) return;
    const controller = new AbortController();
    if (!token) {
      queueMicrotask(() => setLoad({ kind: "missing" }));
      return;
    }
    void refresh(controller.signal);
    return () => controller.abort();
  }, [entry, token, refresh]);

  const status = load.kind === "ready" ? load.gift.status : null;
  useEffect(() => {
    if (status !== "draft" && status !== "pending_payment" && status !== "paid") return;
    const delay = status === "paid" ? PAID_POLL_MS : PENDING_POLL_MS;
    const timer = window.setInterval(() => {
      setNow(Date.now());
      void refresh();
    }, delay);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [status, refresh]);

  const remove = async () => {
    if (!token || !window.confirm("Delete this surprise? The link will stop working and its photos will be erased.")) return;
    setDeleting(true);
    try {
      await api(`/api/gifts/${publicId}`, { method: "DELETE", token });
      vault.remove(publicId);
      notifyVault();
      setLoad({ kind: "deleted" });
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Couldn't delete the surprise.");
    } finally {
      setDeleting(false);
    }
  };

  if (entry === undefined || load.kind === "loading") {
    return (
      <Shell>
        <div className="grid place-items-center py-24" role="status">
          <Loader2 className="size-8 animate-spin text-plum-700" aria-hidden="true" />
          <span className="sr-only">Loading your surprise…</span>
        </div>
      </Shell>
    );
  }

  if (load.kind === "missing") {
    return (
      <Shell>
        <Message
          title="We can't show this surprise here"
          body="Its details are only available in the browser you created it with. If you paid and lost the link, you can recover it with your payment details."
        >
          <ButtonLink href="/recover">Recover my link</ButtonLink>
          <ButtonLink href="/create" variant="secondary">
            Create a surprise
          </ButtonLink>
        </Message>
      </Shell>
    );
  }

  if (load.kind === "deleted") {
    return (
      <Shell>
        <Message title="Surprise deleted" body="The link no longer works and its photos have been erased.">
          <ButtonLink href="/create">Create a new surprise</ButtonLink>
        </Message>
      </Shell>
    );
  }

  if (load.kind === "error") {
    return (
      <Shell>
        <Message title="Something went wrong" body={load.message}>
          <Button onClick={() => void refresh()}>Try again</Button>
        </Message>
      </Shell>
    );
  }

  const gift = load.gift;
  const occasion = OCCASIONS[gift.occasion];

  if (gift.status === "draft" || gift.status === "pending_payment") {
    const waitingLong = now - pendingSince > 60_000;
    return (
      <Shell>
        <Message
          title={
            checkoutNotice && gift.status === "draft"
              ? "Payment wasn't completed"
              : gift.status === "draft"
                ? "This surprise isn't paid for yet"
                : "Confirming your payment…"
          }
          body={
            checkoutNotice ??
            (gift.status === "draft"
              ? "Finish checkout to get your private link."
              : waitingLong
                ? "This is taking longer than usual. If money left your account, your link will appear here automatically — or recover it with your payment ID."
                : "This usually takes a few seconds. Please keep this page open.")
          }
        >
          {gift.status === "pending_payment" ? (
            <p role="status" className="flex items-center gap-2 text-sm font-bold text-plum-800">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Checking with the payment provider
            </p>
          ) : null}
          <ButtonLink href="/create" variant={gift.status === "draft" ? "primary" : "secondary"}>
            {gift.status === "draft" ? "Continue to payment" : "Back to checkout"}
          </ButtonLink>
          {waitingLong ? (
            <ButtonLink href="/recover" variant="ghost">
              Recover with payment ID
            </ButtonLink>
          ) : null}
        </Message>
      </Shell>
    );
  }

  if (gift.status === "expired") {
    return (
      <Shell>
        <Message title="This surprise has ended" body="It reached the end of its availability, and its content was deleted.">
          <ButtonLink href="/create">Create a new surprise</ButtonLink>
        </Message>
      </Shell>
    );
  }

  const locked = gift.unlockAt !== null && Date.parse(gift.unlockAt) > now;

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Shell>
          <div style={themeStyle(occasion.theme)} className="occasion-surface relative overflow-hidden rounded-panel px-6 py-10 text-center shadow-lift sm:px-10">
            <Burst kind="confetti" seed={9} count={40} />
            <GiftBox state="lifting" className="mx-auto w-28" />
            <p className="eyebrow mt-4 text-(--occ-accent)">Payment confirmed</p>
            <h1 className="mt-2 font-display text-display-lg text-balance">
              Your surprise for {gift.recipientName} is ready
            </h1>
            <p className="mx-auto mt-3 max-w-md text-(--occ-muted)">
              {checkoutNotice ??
                "Share the link below. Only people with the link can open it, and it never appears in search results."}
            </p>
          </div>

          <section className="mt-6 rounded-panel bg-white p-5 ring-1 ring-line sm:p-7" aria-label="Share">
            <ShareActions url={gift.shareUrl!} publicId={gift.publicId} recipientName={gift.recipientName} />
            {locked ? (
              <p className="mt-5 flex gap-2 rounded-2xl bg-ivory-100 p-4 text-sm text-plum-900">
                <CalendarClock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  Locked until <span className="font-bold">{dateTime.format(new Date(gift.unlockAt!))}</span>. Until then,
                  anyone opening the link sees only a countdown.
                </span>
              </p>
            ) : null}
            <p className="mt-4 text-xs text-ink-muted">Opening the link yourself in this browser won&rsquo;t count as a view.</p>
          </section>

          <section className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Activity">
            <Stat icon={<Eye className="size-5" aria-hidden="true" />} label="Views" value={formatCount(gift.viewCount)} />
            <Stat
              icon={<MailOpen className="size-5" aria-hidden="true" />}
              label="Opened"
              value={gift.openedAt ? dateOnly.format(new Date(gift.openedAt)) : "Not yet"}
            />
            {gift.revealStyle === "letter" && gift.finalQuestion ? (
              <Stat
                icon={<Heart className="size-5" aria-hidden="true" />}
                label="Their answer"
                value={gift.answer === "yes" ? occasion.yesLabel : gift.answer === "no" ? occasion.noLabel : "Waiting"}
              />
            ) : (
              <Stat icon={<CalendarClock className="size-5" aria-hidden="true" />} label="Available until" value={dateOnly.format(new Date(gift.expiresAt))} />
            )}
          </section>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <ButtonLink href="/create" variant="secondary">
              Create another surprise
            </ButtonLink>
            <button
              type="button"
              onClick={remove}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-coral-700 hover:bg-blush-50 disabled:opacity-50"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
              Delete this surprise
            </button>
          </div>
          <p className="mt-6 text-center text-xs text-ink-muted">
            Lost this page later? Bookmark it, or use{" "}
            <Link href="/recover" className="underline underline-offset-2">
              link recovery
            </Link>{" "}
            with your Razorpay payment ID.
          </p>
        </Shell>
      </MotionConfig>
    </LazyMotion>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-2xl px-5 pt-24 pb-16 sm:px-8 lg:pt-28">{children}</div>;
}

function Message({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-panel bg-white px-6 py-12 text-center ring-1 ring-line sm:px-10">
      <h1 className="font-display text-display-md text-plum-900">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-muted">{body}</p>
      {children ? <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">{children}</div> : null}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-card bg-white p-5 ring-1 ring-line">
      <p className="flex items-center gap-2 text-sm font-bold text-ink-muted">
        <span className="text-coral-700">{icon}</span>
        {label}
      </p>
      <p className="mt-2 font-display text-2xl text-plum-900" data-stat={label}>
        {value}
      </p>
    </div>
  );
}
