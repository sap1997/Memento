"use client";

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import { ArrowLeft, Loader2, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Button, ButtonArrow } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import {
  EMPTY_BUILDER,
  previewData,
  reviveBuilder,
  stepErrors,
  stepForField,
  suggestedMusicTrackId,
  toGiftInput,
  type BuilderErrors,
  type BuilderField,
  type BuilderState,
} from "@/lib/builder";
import { sendEvent } from "@/lib/client/analytics";
import { api, ClientApiError } from "@/lib/client/api";
import { redirectToPayu } from "@/lib/client/payu";
import { loadRazorpay, type RazorpaySuccess } from "@/lib/client/razorpay";
import { vault } from "@/lib/client/vault";
import {
  CREATE_STEPS,
  canAdvance,
  createHref,
  nextStep,
  previousStep,
  stepsFor,
  type CreateSelection,
  type CreateStep,
} from "@/lib/create-flow";
import { formatPaise } from "@/lib/format";
import type { CheckoutSession, CreateGiftResponse, GiftMusicView, GiftPhotoView, SenderGiftView } from "@/lib/gift-types";
import { isMusicTrackId } from "@/lib/music";
import { OCCASIONS, type OccasionId } from "@/lib/occasions";
import { PACKAGES, type PackageId } from "@/lib/packages";
import { themeStyle } from "@/lib/theme";
import { localInputToIso } from "@/lib/unlock";
import { DetailsForm, fieldId } from "./DetailsForm";
import { FlowStepper } from "./FlowStepper";
import { LocalTestCheckout, type LocalCheckoutResult } from "./LocalTestCheckout";
import { MusicPicker } from "./MusicPicker";
import { OccasionPicker } from "./OccasionPicker";
import { PackagePicker } from "./PackagePicker";
import { PhotoUploader, type Draft } from "./PhotoUploader";
import { PreviewStep } from "./PreviewStep";
import { ReviewPanel, type PaymentMode } from "./ReviewPanel";
import { ScheduleStep } from "./ScheduleStep";
import { StylePicker } from "./StylePicker";
import { ThemePreview } from "./ThemePreview";

const STORAGE_KEY = "wishora:builder:v1";
const SAVE_TTL_MS = 48 * 3_600_000;

interface Saved {
  state: BuilderState;
  step: CreateStep;
  draft: Draft | null;
}

function parseSaved(raw: string | null | undefined): Saved | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as { state?: unknown; step?: unknown; draft?: unknown; savedAt?: unknown };
    if (typeof data.savedAt !== "number" || Date.now() - data.savedAt > SAVE_TTL_MS) return null;
    const state = reviveBuilder(data.state);
    if (!state) return null;
    const step = CREATE_STEPS.includes(data.step as CreateStep) ? (data.step as CreateStep) : "occasion";
    const d = data.draft as Partial<Draft> | null | undefined;
    const draft = d && typeof d.publicId === "string" && typeof d.editToken === "string" ? { publicId: d.publicId, editToken: d.editToken } : null;
    return { state, step, draft };
  } catch {
    return null;
  }
}

const COPY: Record<CreateStep, { title: (s: BuilderState) => string; description: (s: BuilderState) => string }> = {
  occasion: {
    title: () => "What are we celebrating?",
    description: () => "Choose the feeling. Each one comes with its own colours, words and reveal.",
  },
  package: {
    title: () => "Choose your package",
    description: (s) =>
      s.occasion
        ? `How big should this ${OCCASIONS[s.occasion].name.toLowerCase()} surprise be? One-time payment, no subscription.`
        : "One-time payment, no subscription.",
  },
  style: {
    title: () => "How should it open?",
    description: () => "Craft the first second they feel: a gift lid lifting, or a wax seal breaking.",
  },
  details: {
    title: () => "Write what they’ll keep",
    description: () => "Their name, your name, and the words that land after the open.",
  },
  photos: {
    title: (s) => (s.package && PACKAGES[s.package].limits.maxPhotos === 1 ? "Add a photo" : "Add your photos"),
    description: (s) =>
      s.package && PACKAGES[s.package].limits.maxPhotos === 1
        ? "It becomes a Polaroid in the reveal. Optional, but it makes it theirs."
        : "The first becomes a Polaroid, the rest a little gallery. All optional.",
  },
  music: {
    title: () => "Set the mood",
    description: (s) =>
      s.package && PACKAGES[s.package].limits.customMusic
        ? "Pick a Wishora soundtrack, or upload a song of your own. Music starts when they open the gift."
        : "Pick a soft soundtrack for the reveal — or leave it quiet. Music starts when they open the gift.",
  },
  schedule: {
    title: () => "When should it open?",
    description: () => "Send the link today and let it unlock at exactly the right moment.",
  },
  preview: {
    title: () => "Preview your surprise",
    description: () => "Nothing is sent yet. Tap through it exactly as they will.",
  },
  review: {
    title: () => "Review & pay",
    description: () => "Check the details. Your private link is created as soon as payment is confirmed.",
  },
};

interface CreateFlowProps {
  initialSelection: CreateSelection;
  initialStep: CreateStep;
  paymentMode: PaymentMode;
}

const subscribe = () => () => undefined;

/**
 * Restores in-progress work from this browser after hydration (remounting the
 * builder once), so server and client renders always match.
 */
export function CreateFlow(props: CreateFlowProps) {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(STORAGE_KEY),
    () => undefined,
  );
  const saved = useMemo(() => parseSaved(raw), [raw]);
  const hydrated = raw !== undefined;
  return <BuilderFlow key={hydrated ? "client" : "server"} {...props} saved={hydrated ? saved : null} persist={hydrated} />;
}

function initial(selection: CreateSelection, step: CreateStep, saved: Saved | null): Saved {
  const fresh: BuilderState = {
    ...EMPTY_BUILDER,
    occasion: selection.occasion,
    package: selection.package,
    revealStyle: selection.occasion ? OCCASIONS[selection.occasion].defaultReveal : null,
  };
  if (!saved) return { state: fresh, step, draft: null };
  const urlMatches =
    selection.occasion === null ||
    (selection.occasion === saved.state.occasion && (selection.package === null || selection.package === saved.state.package));
  if (urlMatches) {
    const steps = stepsFor(saved.state.package);
    return { ...saved, step: steps.includes(saved.step) ? saved.step : "review" };
  }
  // Different occasion/package from the URL = a new surprise; don't reuse the old draft
  // (especially after a paid PayU return left the previous gift id in localStorage).
  const occasionChanged = selection.occasion !== saved.state.occasion;
  return {
    draft: null,
    step,
    state: {
      ...EMPTY_BUILDER,
      occasion: selection.occasion,
      package: selection.package,
      revealStyle: selection.occasion ? OCCASIONS[selection.occasion].defaultReveal : null,
      // Keep typed names/message only when the occasion stayed the same.
      ...(occasionChanged
        ? {}
        : {
            senderName: saved.state.senderName,
            recipientName: saved.state.recipientName,
            message: saved.state.message,
            finalQuestion: saved.state.finalQuestion,
            sinceDate: saved.state.sinceDate,
          }),
    },
  };
}

type PayStatus = "idle" | "starting" | "open" | "verifying";

function BuilderFlow({
  initialSelection,
  initialStep,
  paymentMode,
  saved,
  persist,
}: CreateFlowProps & { saved: Saved | null; persist: boolean }) {
  const router = useRouter();
  const [start] = useState(() => initial(initialSelection, initialStep, saved));
  const [state, setState] = useState<BuilderState>(start.state);
  const [step, setStep] = useState<CreateStep>(start.step);
  const [draft, setDraft] = useState<Draft | null>(start.draft);
  const [photos, setPhotos] = useState<GiftPhotoView[]>([]);
  const [customMusic, setCustomMusic] = useState<GiftMusicView | null>(null);
  const [errors, setErrors] = useState<BuilderErrors>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [flowError, setFlowError] = useState<string | null>(null);
  const [payStatus, setPayStatus] = useState<PayStatus>("idle");
  const [notice, setNotice] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [localSession, setLocalSession] = useState<CheckoutSession | null>(null);
  const hasNavigated = useRef(false);
  const syncedKey = useRef<string | null>(null);
  const inflight = useRef<Promise<Draft | null> | null>(null);

  const occasion = state.occasion ? OCCASIONS[state.occasion] : null;
  const pkg = state.package ? PACKAGES[state.package] : null;
  const steps = stepsFor(state.package);
  const selection: CreateSelection = { occasion: state.occasion, package: state.package };

  useEffect(() => {
    window.history.replaceState(window.history.state, "", createHref({ occasion: state.occasion, package: state.package }));
  }, [state.occasion, state.package]);

  useEffect(() => {
    const checkout = new URLSearchParams(window.location.search).get("checkout");
    if (!checkout) return;
    const messages: Record<string, { tone: "error" | "info"; text: string }> = {
      failed: { tone: "error", text: "Payment didn't go through. You haven't been charged — you can try again." },
      cancelled: { tone: "info", text: "Payment cancelled. You can try again whenever you're ready." },
      invalid: { tone: "error", text: "We couldn't verify that payment response. If money left your account, recover your link with the payment ID." },
      missing: { tone: "error", text: "We couldn't match that payment to a surprise. Try recovering with your payment ID." },
      error: { tone: "error", text: "Something went wrong confirming payment. If you were charged, recover your link with the payment ID." },
    };
    const message = messages[checkout];
    if (message) setNotice(message);
    const url = new URL(window.location.href);
    url.searchParams.delete("checkout");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
  }, []);

  useEffect(() => {
    if (!persist) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, step, draft, savedAt: Date.now() }));
    } catch {
      // Storage unavailable: the flow still works, it just won't survive a reload.
    }
  }, [persist, state, step, draft]);

  // Refresh photos (signed URLs expire) and status for a restored draft.
  const restoredDraft = useRef(start.draft);
  useEffect(() => {
    const d = restoredDraft.current;
    if (!d) return;
    const controller = new AbortController();
    api<SenderGiftView>(`/api/gifts/${d.publicId}`, { token: d.editToken, signal: controller.signal })
      .then((gift) => {
        if (gift.status === "paid") {
          localStorage.removeItem(STORAGE_KEY);
          router.replace(`/s/${d.publicId}`);
          return;
        }
        setPhotos(gift.photos);
        const soundtrack = gift.music;
        if (soundtrack?.kind === "custom") {
          setCustomMusic(soundtrack);
          setState((s) => ({ ...s, musicTrackId: null }));
        } else {
          setCustomMusic(null);
          if (soundtrack?.kind === "curated" && isMusicTrackId(soundtrack.trackId)) {
            setState((s) => ({ ...s, musicTrackId: soundtrack.trackId }));
          }
        }
      })
      .catch((error: unknown) => {
        if (error instanceof ClientApiError && error.status === 404) setDraft(null);
      });
    return () => controller.abort();
  }, [router]);

  const focusHeading = useCallback((node: HTMLHeadingElement | null) => {
    if (!node || !hasNavigated.current) return;
    node.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const goTo = (target: CreateStep) => {
    hasNavigated.current = true;
    setFlowError(null);
    setNotice(null);
    setStep(target);
  };

  const update = (patch: Partial<BuilderState>) => {
    setState((s) => ({ ...s, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(patch)) delete next[key as BuilderField];
      return next;
    });
  };

  const chooseOccasion = (id: OccasionId) =>
    setState((s) => ({
      ...s,
      occasion: id,
      revealStyle: s.occasion === id && s.revealStyle ? s.revealStyle : OCCASIONS[id].defaultReveal,
      finalQuestion: s.occasion === id ? s.finalQuestion : "",
      musicTrackId: s.occasion === id ? s.musicTrackId : suggestedMusicTrackId(id, s.package),
    }));

  const choosePackage = (id: PackageId) => {
    setState((s) => ({
      ...s,
      package: id,
      musicTrackId: PACKAGES[id].limits.ambientMusic
        ? (s.musicTrackId ?? suggestedMusicTrackId(s.occasion, id))
        : null,
    }));
    if (!PACKAGES[id].limits.customMusic) setCustomMusic(null);
    sendEvent({ name: "package_selected", package: id, occasion: state.occasion ?? undefined });
  };

  const focusField = (field: string) => {
    window.requestAnimationFrame(() => document.getElementById(fieldId(field as BuilderField))?.focus());
  };

  const applyServerErrors = (error: ClientApiError): boolean => {
    const entries = Object.entries(error.fields);
    if (entries.length === 0) return false;
    setErrors(Object.fromEntries(entries) as BuilderErrors);
    const [field] = entries[0]!;
    const target = stepForField(field);
    if (target !== step) goTo(target);
    focusField(field);
    return true;
  };

  /** Creates the draft on first save, then keeps it in sync. Only one save runs at a time. */
  const syncDraft = async (): Promise<Draft | null> => {
    if (inflight.current) return inflight.current;
    const input = toGiftInput(state);
    if (!input) return null;
    const key = JSON.stringify(input);
    if (draft && syncedKey.current === key) return draft;

    const run = (async () => {
      if (draft) {
        try {
          const gift = await api<SenderGiftView>(`/api/gifts/${draft.publicId}`, {
            method: "PATCH",
            token: draft.editToken,
            body: input,
          });
          setPhotos(gift.photos);
          if (gift.music?.kind === "custom") setCustomMusic(gift.music);
          else if (!gift.hasCustomMusic) setCustomMusic(null);
          vault.update(draft.publicId, { recipientName: gift.recipientName, occasion: gift.occasion });
          syncedKey.current = key;
          return draft;
        } catch (error) {
          if (error instanceof ClientApiError && error.code === "not_editable") {
            localStorage.removeItem(STORAGE_KEY);
            router.push(`/s/${draft.publicId}`);
            return null;
          }
          if (!(error instanceof ClientApiError && error.status === 404)) throw error;
          setPhotos([]);
        }
      }
      const created = await api<CreateGiftResponse>("/api/gifts", { method: "POST", body: input });
      const next = { publicId: created.publicId, editToken: created.editToken };
      vault.save({
        ...next,
        occasion: created.gift.occasion,
        recipientName: created.gift.recipientName,
        createdAt: new Date().toISOString(),
      });
      setDraft(next);
      setPhotos(created.gift.photos);
      if (created.gift.music?.kind === "custom") setCustomMusic(created.gift.music);
      syncedKey.current = key;
      return next;
    })();

    inflight.current = run;
    try {
      return await run;
    } finally {
      inflight.current = null;
    }
  };

  const ensureDraft = async () => {
    try {
      return await syncDraft();
    } catch (error) {
      if (error instanceof ClientApiError) applyServerErrors(error);
      throw error;
    }
  };

  const validate = (stepsToCheck: CreateStep[]): boolean => {
    for (const s of stepsToCheck) {
      const errs = stepErrors(s, state);
      const first = Object.keys(errs)[0];
      if (first) {
        setErrors(errs);
        if (s !== step) goTo(s);
        focusField(first);
        return false;
      }
    }
    return true;
  };

  const save = async (): Promise<boolean> => {
    setBusy(true);
    setFlowError(null);
    try {
      return (await syncDraft()) !== null;
    } catch (error) {
      if (error instanceof ClientApiError && applyServerErrors(error)) return false;
      setFlowError(error instanceof Error ? error.message : "We couldn't save your surprise. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  /* ───────────── Payment ───────────── */

  const finish = (d: Draft) => {
    vault.update(d.publicId, { paid: true });
    localStorage.removeItem(STORAGE_KEY);
    router.push(`/s/${d.publicId}`);
  };

  const confirmPayment = async (d: Draft, response: RazorpaySuccess) => {
    setPayStatus("verifying");
    setNotice({ tone: "info", text: "Confirming your payment…" });
    try {
      await api(`/api/gifts/${d.publicId}/checkout/confirm`, { method: "POST", token: d.editToken, body: response });
      finish(d);
    } catch (error) {
      if (error instanceof ClientApiError && (error.code === "duplicate_payment" || error.status === 0)) {
        // Already paid, or the network dropped: the status page re-checks with the gateway.
        finish(d);
        return;
      }
      setPayStatus("idle");
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "We couldn't confirm the payment." });
    }
  };

  const onLocalResult = (d: Draft) => (result: LocalCheckoutResult) => {
    setLocalSession(null);
    if (result.type === "success") void confirmPayment(d, result.response);
    else {
      setPayStatus("idle");
      setNotice(
        result.type === "failure"
          ? { tone: "error", text: `Payment failed: ${result.description} You haven't been charged — please try again.` }
          : { tone: "info", text: "Payment cancelled. You can try again whenever you're ready." },
      );
    }
  };

  const pay = async () => {
    if (!validate(["style", "details", "schedule"])) return;
    setPayStatus("starting");
    setNotice(null);
    try {
      const d = await syncDraft();
      if (!d) {
        setPayStatus("idle");
        return;
      }
      const session = await api<CheckoutSession>(`/api/gifts/${d.publicId}/checkout`, { method: "POST", token: d.editToken });
      if (session.provider === "local") {
        setLocalSession(session);
        setPayStatus("open");
        return;
      }
      if (session.provider === "payu") {
        if (!session.payu) throw new Error("PayU checkout is missing form fields.");
        setPayStatus("open");
        setNotice({ tone: "info", text: "Redirecting you to PayU…" });
        redirectToPayu(session.payu.actionUrl, session.payu.params);
        return;
      }
      const Razorpay = await loadRazorpay();
      const checkout = new Razorpay({
        key: session.keyId,
        amount: session.amountPaise,
        currency: session.currency,
        name: "Wishora",
        description: session.description,
        order_id: session.orderId,
        notes: { wishora_public_id: d.publicId },
        theme: { color: "#391832" },
        handler: (response) => void confirmPayment(d, response),
        modal: {
          confirm_close: true,
          ondismiss: () => {
            setPayStatus((s) => (s === "verifying" ? s : "idle"));
            setNotice((n) => n ?? { tone: "info", text: "Payment cancelled. You can try again whenever you're ready." });
          },
        },
      });
      checkout.on("payment.failed", (failure) => {
        setNotice({
          tone: "error",
          text: `Payment failed: ${failure.error.description} You haven't been charged — you can retry in the checkout window.`,
        });
      });
      checkout.open();
      setPayStatus("open");
    } catch (error) {
      setPayStatus("idle");
      if (error instanceof ClientApiError && applyServerErrors(error)) return;
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "We couldn't start checkout." });
    }
  };

  /* ───────────── Navigation ───────────── */

  const advance = async () => {
    switch (step) {
      case "occasion":
      case "package":
        if (!canAdvance(step, selection)) return;
        break;
      case "style":
        if (!validate(["style"])) return;
        break;
      case "details":
      case "schedule":
        if (!validate([step]) || !(await save())) return;
        break;
      case "photos":
      case "music":
        if (uploading) return;
        if (step === "music" && !(await save())) return;
        break;
      case "preview":
        if (!validate(["style", "details", "schedule"]) || !(await save())) return;
        break;
      case "review":
        await pay();
        return;
    }
    goTo(nextStep(step, state.package));
  };

  const detailsComplete =
    state.revealStyle !== null && toGiftInput(state) !== null && Object.keys(stepErrors("details", state)).length === 0;
  const scheduleComplete = Object.keys(stepErrors("schedule", state)).length === 0;
  const reachable = steps.filter((s) => {
    if (s === "occasion") return true;
    if (s === "package") return state.occasion !== null;
    if (s === "style" || s === "details") return state.occasion !== null && state.package !== null;
    if (s === "photos" || s === "music" || s === "schedule") return detailsComplete;
    return detailsComplete && scheduleComplete;
  });

  const startOver = () => {
    if (!window.confirm("Start over? Your current surprise will be discarded.")) return;
    if (draft) {
      void api(`/api/gifts/${draft.publicId}`, { method: "DELETE", token: draft.editToken }).catch(() => undefined);
      vault.remove(draft.publicId);
    }
    localStorage.removeItem(STORAGE_KEY);
    setState(EMPTY_BUILDER);
    setDraft(null);
    setPhotos([]);
    setCustomMusic(null);
    setErrors({});
    syncedKey.current = null;
    goTo("occasion");
  };

  const copy = COPY[step];
  const stepIndex = steps.indexOf(step);
  const preview = previewData(state, photos, customMusic);
  const unlockIso = pkg?.limits.scheduledUnlock && state.scheduleMode === "later" ? localInputToIso(state.unlockAt) : null;
  const wide = step === "preview" || step === "review";
  const started = Boolean(state.occasion || state.recipientName || state.message || draft);
  const paying = payStatus !== "idle";

  const primary = (() => {
    if (step === "review") {
      if (payStatus === "starting") return { label: "Opening checkout…", loading: true };
      if (payStatus === "verifying") return { label: "Confirming…", loading: true };
      return { label: pkg ? `Pay ${formatPaise(pkg.pricePaise)}` : "Pay", loading: false };
    }
    if (busy) return { label: "Saving…", loading: true };
    if (step === "preview") return { label: "Review & pay", loading: false };
    return { label: "Continue", loading: false };
  })();
  const primaryDisabled =
    busy ||
    paying ||
    ((step === "photos" || step === "music") && uploading) ||
    (step === "review" && paymentMode === "unavailable") ||
    ((step === "occasion" || step === "package") && !canAdvance(step, selection));

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative isolate min-h-[calc(100dvh-4rem)] pt-24 lg:pt-28">
          <AnimatePresence initial={false}>
            <m.div
              key={occasion?.id ?? "none"}
              aria-hidden="true"
              style={occasion ? themeStyle(occasion.theme) : undefined}
              className="absolute inset-0 -z-10 bg-[radial-gradient(70%_45%_at_80%_0%,color-mix(in_oklab,var(--occ-glow)_34%,transparent),transparent_70%),radial-gradient(50%_40%_at_0%_30%,color-mix(in_oklab,var(--occ-glow)_16%,transparent),transparent_70%)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            />
          </AnimatePresence>

          <Container>
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <FlowStepper steps={steps} current={step} reachable={reachable} onSelect={goTo} />
              </div>
              {started && persist ? (
                <button
                  type="button"
                  onClick={startOver}
                  className="hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-ink-muted hover:bg-plum-800/6 hover:text-plum-900 sm:inline-flex"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Start over
                </button>
              ) : null}
            </div>

            <div
              className={
                wide
                  ? "mt-8"
                  : "mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-14"
              }
            >
              <div className="min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <m.section
                    key={step}
                    aria-labelledby="create-step-title"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={wide ? "mx-auto max-w-3xl" : undefined}
                  >
                    <p className="eyebrow text-coral-700">
                      Step {stepIndex + 1} of {steps.length}
                    </p>
                    <h1
                      id="create-step-title"
                      ref={focusHeading}
                      tabIndex={-1}
                      className="mt-2 text-display-lg text-plum-900 focus:outline-none"
                    >
                      {copy.title(state)}
                    </h1>
                    <p className="mt-3 max-w-xl text-[1.0625rem] leading-relaxed text-ink-muted">{copy.description(state)}</p>

                    <div className="mt-8">
                      {step === "occasion" ? <OccasionPicker value={state.occasion} onChange={chooseOccasion} /> : null}
                      {step === "package" ? <PackagePicker value={state.package} onChange={choosePackage} /> : null}
                      {step === "style" && occasion ? (
                        <StylePicker
                          occasion={occasion}
                          value={state.revealStyle}
                          onChange={(revealStyle) => update({ revealStyle })}
                          error={errors.revealStyle}
                        />
                      ) : null}
                      {step === "details" && occasion && pkg ? (
                        <DetailsForm
                          occasion={occasion}
                          pkg={pkg}
                          state={state}
                          errors={errors}
                          onChange={update}
                          onSubmit={() => void advance()}
                        />
                      ) : null}
                      {step === "photos" && pkg ? (
                        <PhotoUploader
                          pkg={pkg}
                          photos={photos}
                          onPhotosChange={setPhotos}
                          ensureDraft={ensureDraft}
                          onBusyChange={setUploading}
                        />
                      ) : null}
                      {step === "music" && pkg ? (
                        <MusicPicker
                          pkg={pkg}
                          trackId={state.musicTrackId}
                          customMusic={customMusic}
                          onTrackChange={(musicTrackId) => update({ musicTrackId })}
                          onCustomChange={setCustomMusic}
                          ensureDraft={ensureDraft}
                          onBusyChange={setUploading}
                        />
                      ) : null}
                      {step === "schedule" ? <ScheduleStep state={state} errors={errors} onChange={update} /> : null}
                      {step === "preview" && preview ? <PreviewStep gift={preview} unlockAt={unlockIso} /> : null}
                      {step === "review" && occasion && pkg ? (
                        <ReviewPanel
                          occasion={occasion}
                          pkg={pkg}
                          state={state}
                          photoCount={photos.length}
                          paymentMode={paymentMode}
                          onEdit={goTo}
                          notice={notice}
                        />
                      ) : null}
                    </div>
                    {flowError ? (
                      <p role="alert" className="mt-5 rounded-card bg-blush-100 p-4 text-sm font-bold text-coral-700">
                        {flowError}
                      </p>
                    ) : null}
                  </m.section>
                </AnimatePresence>
              </div>

              {wide ? null : (
                <aside aria-label="Live theme preview" className="hidden lg:block">
                  <div className="sticky top-28">
                    <ThemePreview
                      occasion={occasion}
                      pkg={pkg}
                      recipientName={state.recipientName}
                      message={state.message}
                      revealStyle={state.revealStyle}
                    />
                    {occasion ? (
                      <p className="mt-4 text-center text-sm text-ink-muted">
                        Preview of the <span className="font-bold text-plum-800">{occasion.name}</span> theme
                      </p>
                    ) : null}
                  </div>
                </aside>
              )}
            </div>
          </Container>

          {/* Action bar */}
          <div className="sticky bottom-0 z-30 mt-12 border-t border-line bg-ivory-50/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg">
            <Container className="flex h-[4.5rem] items-center justify-between gap-3">
              <div className="min-w-0" aria-live="polite">
                {occasion || pkg ? (
                  <>
                    <p className="truncate text-sm font-bold text-plum-900">
                      {[occasion?.name, pkg?.name].filter(Boolean).join(" · ")}
                    </p>
                    <p className="text-xs whitespace-nowrap text-ink-muted">
                      {pkg ? `${formatPaise(pkg.pricePaise)} one-time` : "Choose a package next"}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-ink-muted">Nothing selected yet</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {step !== "occasion" ? (
                  <Button
                    variant="ghost"
                    onClick={() => goTo(previousStep(step, state.package))}
                    disabled={paying}
                    className="px-3.5"
                  >
                    <ArrowLeft className="size-4" strokeWidth={2.2} aria-hidden="true" />
                    Back
                  </Button>
                ) : null}
                <Button onClick={() => void advance()} disabled={primaryDisabled}>
                  {primary.loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {primary.label}
                  {!primary.loading && step !== "review" ? <ButtonArrow /> : null}
                </Button>
              </div>
            </Container>
          </div>
        </div>

        {draft ? <LocalTestCheckout session={localSession} onResult={onLocalResult(draft)} /> : null}
      </MotionConfig>
    </LazyMotion>
  );
}
