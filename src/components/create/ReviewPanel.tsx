import { CalendarClock, Check, Eye, Images, PenLine } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { OccasionIcon } from "@/components/icons/OccasionIcon";
import { formatPaise } from "@/lib/format";
import { REVEAL_STYLES, type Occasion } from "@/lib/occasions";
import { allFeatures, type GiftPackage } from "@/lib/packages";
import { ThemePreview } from "./ThemePreview";

interface ReviewPanelProps {
  occasion: Occasion;
  pkg: GiftPackage;
  onChangeOccasion: () => void;
  onChangePackage: () => void;
}

function upcomingSteps(pkg: GiftPackage): Array<{ icon: LucideIcon; label: string }> {
  const steps: Array<{ icon: LucideIcon; label: string }> = [
    { icon: PenLine, label: "Add their name, your name and your message" },
  ];
  if (pkg.limits.maxPhotos > 0) {
    steps.push({
      icon: Images,
      label: pkg.limits.maxPhotos === 1 ? "Add a photo for the Polaroid" : `Add up to ${pkg.limits.maxPhotos} photos`,
    });
  }
  if (pkg.limits.scheduledUnlock) steps.push({ icon: CalendarClock, label: "Choose when it unlocks" });
  steps.push({ icon: Eye, label: "Preview the full experience, then pay and share" });
  return steps;
}

export function ReviewPanel({ occasion, pkg, onChangeOccasion, onChangePackage }: ReviewPanelProps) {
  return (
    <div className="space-y-5">
      <ThemePreview occasion={occasion} pkg={pkg} className="mx-auto w-full max-w-sm pb-3 lg:hidden" />

      <div>
        <dl className="divide-y divide-line rounded-panel bg-white ring-1 ring-line">
          <div className="flex items-center gap-4 p-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blush-100 text-coral-700 [--icon-fill:transparent]">
              <OccasionIcon occasion={occasion.id} className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-bold tracking-[0.12em] text-ink-muted uppercase">Occasion</dt>
              <dd className="font-display text-xl text-plum-900">{occasion.name}</dd>
            </div>
            <button
              type="button"
              onClick={onChangeOccasion}
              className="rounded-full px-3 py-1.5 text-sm font-bold text-coral-700 hover:bg-blush-50"
            >
              Change<span className="sr-only"> occasion</span>
            </button>
          </div>
          <div className="flex items-center gap-4 p-5">
            <span className="grid h-11 min-w-11 shrink-0 place-items-center rounded-2xl bg-plum-50 px-2 font-display text-[0.9375rem] text-plum-800">
              {formatPaise(pkg.pricePaise)}
            </span>
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-bold tracking-[0.12em] text-ink-muted uppercase">Package</dt>
              <dd className="font-display text-xl text-plum-900">{pkg.name}</dd>
            </div>
            <button
              type="button"
              onClick={onChangePackage}
              className="rounded-full px-3 py-1.5 text-sm font-bold text-coral-700 hover:bg-blush-50"
            >
              Change<span className="sr-only"> package</span>
            </button>
          </div>
          <div className="p-5">
            <dt className="text-xs font-bold tracking-[0.12em] text-ink-muted uppercase">Suggested reveal</dt>
            <dd className="mt-1">
              <span className="font-display text-xl text-plum-900">{REVEAL_STYLES[occasion.defaultReveal].name}</span>
              <span className="mt-1 block text-sm text-ink-muted">{REVEAL_STYLES[occasion.defaultReveal].description}</span>
            </dd>
          </div>
        </dl>
      </div>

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
          <h2 className="text-xl">What happens next</h2>
          <p className="mt-1.5 text-sm text-plum-200">
            You&rsquo;ll personalise everything and see the exact experience before paying.
          </p>
          <ol className="mt-5 space-y-3.5">
            {upcomingSteps(pkg).map(({ icon: Icon, label }, index) => (
              <li key={label} className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/8 text-coral-300">
                  <Icon className="size-4.5" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="text-[0.9375rem]">
                  <span className="sr-only">Step {index + 1}: </span>
                  {label}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
