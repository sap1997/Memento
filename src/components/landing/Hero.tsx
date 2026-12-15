import { Link2, Smartphone, Sparkles } from "lucide-react";
import { Sparkle } from "@/components/brand/Sparkle";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { formatPaise } from "@/lib/format";
import { PACKAGES } from "@/lib/packages";
import { HeroShowcaseLazy } from "./HeroShowcaseLazy";

const TRUST_POINTS = [
  { icon: Smartphone, label: "Opens on any phone — no app" },
  { icon: Link2, label: "Private, unguessable link" },
  { icon: Sparkles, label: `From ${formatPaise(PACKAGES.mini.pricePaise)}, one-time` },
] as const;

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="grain relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:pt-40 lg:pb-28">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(50%_42%_at_92%_8%,color-mix(in_oklab,var(--color-gold-400)_38%,transparent),transparent_68%),radial-gradient(48%_40%_at_0%_88%,color-mix(in_oklab,var(--color-plum-300)_28%,transparent),transparent_72%),radial-gradient(42%_36%_at_48%_0%,color-mix(in_oklab,var(--color-blush-200)_70%,transparent),transparent_70%),linear-gradient(165deg,var(--color-ivory-50),var(--color-blush-50)_55%,color-mix(in_oklab,var(--color-plum-50)_65%,var(--color-ivory-100)))]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-gold-200)_22%,transparent),transparent)]"
      />

      <Container className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-12">
        <div className="max-w-xl">
          <p className="font-display text-[clamp(2.75rem,6vw,4.25rem)] leading-none font-medium tracking-[-0.03em] text-plum-900">
            Wishora
          </p>
          <p className="mt-3 inline-flex items-center gap-2 text-[0.8125rem] font-bold tracking-[0.14em] text-gold-500 uppercase">
            <span className="grid size-5 place-items-center rounded-full bg-plum-900 text-gold-200">
              <Sparkle className="size-2.5" />
            </span>
            Holiday &amp; forever occasions
          </p>

          <h1 id="hero-title" className="mt-6 text-display-xl text-plum-900 sm:text-display-2xl">
            Feelings, wrapped in a <em className="font-wonk text-coral-700">royal</em> reveal.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-muted">
            Personalised animated surprises for Christmas, New Year, birthdays and every season in between —
            private, polished, and made for the moment they open it.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/create" size="lg">
              Create a Surprise
              <ButtonArrow />
            </ButtonLink>
            <ButtonLink href="/#examples" size="lg" variant="secondary">
              Explore Examples
            </ButtonLink>
          </div>

          <ul className="mt-9 grid gap-x-6 gap-y-2.5 text-sm font-semibold text-ink-muted sm:flex sm:flex-wrap">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-gold-500" strokeWidth={2} aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <HeroShowcaseLazy />
      </Container>
    </section>
  );
}
