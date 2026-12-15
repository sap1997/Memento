import { z } from "zod";
import { MUSIC_TRACK_IDS, type MusicTrackId } from "./music";
import { OCCASION_IDS, OCCASIONS, type OccasionId, type RevealStyle } from "./occasions";
import { PACKAGE_IDS, PACKAGES, type PackageId } from "./packages";
import { UNLOCK_LIMITS } from "./retention";
import { charLength, cleanLine, cleanMultiline } from "./text";

export const LIMITS = {
  name: 40,
  message: 400,
  finalQuestionMin: 3,
  finalQuestion: 120,
} as const;

function lineField(label: string, max: number) {
  return z
    .string({ error: `${label} is required.` })
    .transform(cleanLine)
    .pipe(
      z
        .string()
        .min(1, { error: `Please add ${label.toLowerCase()}.` })
        .refine((v) => charLength(v) <= max, { error: `${label} can be at most ${max} characters.` }),
    );
}

export const senderNameSchema = lineField("Your name", LIMITS.name);
export const recipientNameSchema = lineField("Their name", LIMITS.name);

export const messageSchema = z
  .string({ error: "Please write a message." })
  .transform(cleanMultiline)
  .pipe(
    z
      .string()
      .min(1, { error: "Please write a message." })
      .refine((v) => charLength(v) <= LIMITS.message, {
        error: `Your message can be at most ${LIMITS.message} characters.`,
      }),
  );

export const finalQuestionSchema = z
  .string()
  .transform(cleanLine)
  .pipe(
    z
      .string()
      .refine((v) => charLength(v) >= LIMITS.finalQuestionMin, { error: "The question is a little too short." })
      .refine((v) => charLength(v) <= LIMITS.finalQuestion, {
        error: `The question can be at most ${LIMITS.finalQuestion} characters.`,
      }),
  );

export const sinceDateSchema = z.iso
  .date({ error: "Please enter a valid date." })
  .refine((v) => v >= "1900-01-01", { error: "Please enter a date after 1900." });

export const unlockAtSchema = z.iso.datetime({ offset: true, error: "Please choose a valid date and time." });

export const revealStyleSchema = z.enum(["gift", "letter"]);

/** Fields a sender fills in. Business rules that depend on several fields live in `checkGiftRules`. */
export const musicTrackIdSchema = z.enum(MUSIC_TRACK_IDS, { error: "Please choose a soundtrack." });

export const giftFieldsSchema = z.object({
  occasion: z.enum(OCCASION_IDS, { error: "Please choose an occasion." }),
  package: z.enum(PACKAGE_IDS, { error: "Please choose a package." }),
  revealStyle: revealStyleSchema,
  senderName: senderNameSchema,
  recipientName: recipientNameSchema,
  message: messageSchema,
  finalQuestion: finalQuestionSchema.nullish(),
  sinceDate: sinceDateSchema.nullish(),
  unlockAt: unlockAtSchema.nullish(),
  /** Curated track id, or null for silence / when using custom audio. */
  musicTrackId: musicTrackIdSchema.nullish(),
});

export type GiftFieldsInput = z.input<typeof giftFieldsSchema>;
export type GiftFields = z.output<typeof giftFieldsSchema>;

export interface RuleContext {
  now: Date;
  /** True when a custom Ultimate upload is attached. */
  hasCustomMusic?: boolean;
}

export interface RuleIssue {
  path: keyof GiftFields;
  message: string;
}

/** Whether a "since" date (and the days counter) applies to this occasion and package. */
export function allowsSinceDate(occasion: OccasionId, pkg: PackageId): boolean {
  return OCCASIONS[occasion].asksSinceDate && PACKAGES[pkg].limits.daysTogetherCounter;
}

export function allowsFinalQuestion(revealStyle: RevealStyle): boolean {
  return revealStyle === "letter";
}

export function allowsScheduledUnlock(pkg: PackageId): boolean {
  return PACKAGES[pkg].limits.scheduledUnlock;
}

export function allowsAmbientMusic(pkg: PackageId): boolean {
  return PACKAGES[pkg].limits.ambientMusic;
}

export function allowsCustomMusic(pkg: PackageId): boolean {
  return PACKAGES[pkg].limits.customMusic;
}

/** Cross-field rules: package restrictions, occasion-specific fields and date ranges. */
export function checkGiftRules(fields: GiftFields, { now, hasCustomMusic = false }: RuleContext): RuleIssue[] {
  const issues: RuleIssue[] = [];

  if (fields.finalQuestion && !allowsFinalQuestion(fields.revealStyle)) {
    issues.push({ path: "finalQuestion", message: "A final question is only available with the love letter reveal." });
  }

  if (fields.sinceDate) {
    if (!allowsSinceDate(fields.occasion, fields.package)) {
      issues.push({ path: "sinceDate", message: "The days-together counter isn't available for this occasion or package." });
    } else if (fields.sinceDate > now.toISOString().slice(0, 10)) {
      issues.push({ path: "sinceDate", message: "The date can't be in the future." });
    }
  }

  if (fields.unlockAt) {
    if (!allowsScheduledUnlock(fields.package)) {
      issues.push({ path: "unlockAt", message: "Scheduled unlock is only available with Ultimate." });
    } else {
      const at = Date.parse(fields.unlockAt);
      const min = now.getTime() + UNLOCK_LIMITS.minLeadMinutes * 60_000;
      const max = now.getTime() + UNLOCK_LIMITS.maxDays * 86_400_000;
      if (at < min) {
        issues.push({ path: "unlockAt", message: `Choose a time at least ${UNLOCK_LIMITS.minLeadMinutes} minutes from now.` });
      } else if (at > max) {
        issues.push({ path: "unlockAt", message: "Choose a time within the next year." });
      }
    }
  }

  if (fields.musicTrackId) {
    if (!allowsAmbientMusic(fields.package)) {
      issues.push({ path: "musicTrackId", message: "Ambient music is available on Premium and Ultimate." });
    }
  }

  if (hasCustomMusic && !allowsCustomMusic(fields.package)) {
    issues.push({ path: "musicTrackId", message: "Custom song upload is only available with Ultimate." });
  }

  return issues;
}

export type { MusicTrackId };

/** Full validation used by the API. Returns field errors keyed by field name. */
export function giftInputSchema(now: Date = new Date()) {
  return giftFieldsSchema.superRefine((fields, ctx) => {
    for (const issue of checkGiftRules(fields, { now })) {
      ctx.addIssue({ code: "custom", path: [issue.path], message: issue.message });
    }
  });
}

export type FieldErrors = Partial<Record<string, string>>;

export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_form";
    out[key] ??= issue.message;
  }
  return out;
}
