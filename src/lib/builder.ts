import {
  allowsAmbientMusic,
  allowsFinalQuestion,
  allowsSinceDate,
  allowsScheduledUnlock,
  giftInputSchema,
  type GiftFieldsInput,
} from "./gift-schema";
import type { GiftMusicView, GiftPhotoView, GiftRenderData } from "./gift-types";
import { defaultMusicTrackId, getMusicTrack, isMusicTrackId, type MusicTrackId } from "./music";
import { OCCASIONS, isOccasionId, type OccasionId, type RevealStyle } from "./occasions";
import { isPackageId, type PackageId } from "./packages";
import { localInputToIso } from "./unlock";
import type { CreateStep } from "./create-flow";

/** Everything the sender types or picks in the builder. Persisted in this browser. */
export interface BuilderState {
  occasion: OccasionId | null;
  package: PackageId | null;
  revealStyle: RevealStyle | null;
  senderName: string;
  recipientName: string;
  message: string;
  finalQuestion: string;
  sinceDate: string;
  scheduleMode: "now" | "later";
  /** `datetime-local` value in the sender's time zone. */
  unlockAt: string;
  /** Curated track, or null for silence / custom upload. */
  musicTrackId: MusicTrackId | null;
}

export const EMPTY_BUILDER: BuilderState = {
  occasion: null,
  package: null,
  revealStyle: null,
  senderName: "",
  recipientName: "",
  message: "",
  finalQuestion: "",
  sinceDate: "",
  scheduleMode: "now",
  unlockAt: "",
  musicTrackId: null,
};

export type BuilderField = Exclude<keyof BuilderState, "scheduleMode">;
export type BuilderErrors = Partial<Record<BuilderField, string>>;

const STEP_FIELDS: Partial<Record<CreateStep, BuilderField[]>> = {
  style: ["revealStyle"],
  details: ["senderName", "recipientName", "message", "finalQuestion", "sinceDate"],
  music: ["musicTrackId"],
  schedule: ["unlockAt"],
};

/** Which step owns a field, so server-side errors can send the sender to the right place. */
export function stepForField(field: string): CreateStep {
  for (const [step, fields] of Object.entries(STEP_FIELDS)) {
    if ((fields as string[]).includes(field)) return step as CreateStep;
  }
  if (field === "occasion") return "occasion";
  if (field === "package") return "package";
  if (field === "musicTrackId") return "music";
  return "details";
}

/** Builds API input, dropping anything the chosen occasion, package or reveal doesn't support. */
export function toGiftInput(state: BuilderState): GiftFieldsInput | null {
  if (!state.occasion || !state.package || !state.revealStyle) return null;
  const finalQuestion = allowsFinalQuestion(state.revealStyle) && state.finalQuestion.trim() ? state.finalQuestion : null;
  const sinceDate = allowsSinceDate(state.occasion, state.package) && state.sinceDate ? state.sinceDate : null;
  const unlockAt =
    allowsScheduledUnlock(state.package) && state.scheduleMode === "later" ? localInputToIso(state.unlockAt) : null;
  const musicTrackId = allowsAmbientMusic(state.package) ? state.musicTrackId : null;
  return {
    occasion: state.occasion,
    package: state.package,
    revealStyle: state.revealStyle,
    senderName: state.senderName,
    recipientName: state.recipientName,
    message: state.message,
    finalQuestion,
    sinceDate,
    unlockAt,
    musicTrackId,
  };
}

/** Validates the fields owned by one step with the same rules the server applies. */
export function stepErrors(step: CreateStep, state: BuilderState, now = new Date()): BuilderErrors {
  const fields = STEP_FIELDS[step];
  if (!fields) return {};
  if (step === "style" && !state.revealStyle) return { revealStyle: "Please choose how it opens." };
  if (step === "schedule" && state.scheduleMode === "later" && !localInputToIso(state.unlockAt)) {
    return { unlockAt: "Please choose a date and time." };
  }
  const input = toGiftInput(state);
  if (!input) return {};
  const result = giftInputSchema(now).safeParse(input);
  if (result.success) return {};
  const errors: BuilderErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && (fields as string[]).includes(key)) {
      errors[key as BuilderField] ??= issue.message;
    }
  }
  return errors;
}

function curatedMusic(trackId: MusicTrackId | null): GiftMusicView | null {
  if (!trackId) return null;
  const track = getMusicTrack(trackId);
  return { kind: "curated", trackId: track.id, title: track.title, src: track.src };
}

/** Data for the live preview. Empty fields show friendly placeholders. */
export function previewData(
  state: BuilderState,
  photos: GiftPhotoView[],
  customMusic: GiftMusicView | null = null,
): GiftRenderData | null {
  if (!state.occasion || !state.package) return null;
  const occasion = OCCASIONS[state.occasion];
  const revealStyle = state.revealStyle ?? occasion.defaultReveal;
  const input = { ...state, revealStyle };
  const music = allowsAmbientMusic(state.package)
    ? customMusic?.kind === "custom"
      ? customMusic
      : curatedMusic(state.musicTrackId)
    : null;
  return {
    occasion: state.occasion,
    package: state.package,
    revealStyle,
    senderName: state.senderName.trim() || "You",
    recipientName: state.recipientName.trim() || "Their name",
    message: state.message.trim() || occasion.defaultMessage,
    finalQuestion: allowsFinalQuestion(revealStyle) ? input.finalQuestion.trim() || null : null,
    sinceDate: allowsSinceDate(state.occasion, state.package) && state.sinceDate ? state.sinceDate : null,
    photos,
    music,
  };
}

/** Restores a saved builder, ignoring anything malformed. */
export function reviveBuilder(raw: unknown): BuilderState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const str = (key: string) => (typeof r[key] === "string" ? (r[key] as string) : "");
  return {
    occasion: isOccasionId(r.occasion) ? r.occasion : null,
    package: isPackageId(r.package) ? r.package : null,
    revealStyle: r.revealStyle === "gift" || r.revealStyle === "letter" ? r.revealStyle : null,
    senderName: str("senderName"),
    recipientName: str("recipientName"),
    message: str("message"),
    finalQuestion: str("finalQuestion"),
    sinceDate: str("sinceDate"),
    scheduleMode: r.scheduleMode === "later" ? "later" : "now",
    unlockAt: str("unlockAt"),
    musicTrackId: isMusicTrackId(r.musicTrackId) ? r.musicTrackId : null,
  };
}

export function suggestedMusicTrackId(occasion: OccasionId | null, pkg: PackageId | null): MusicTrackId | null {
  if (!occasion || !pkg || !allowsAmbientMusic(pkg)) return null;
  return defaultMusicTrackId(occasion);
}
