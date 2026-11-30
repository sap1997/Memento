import { Link2, Smartphone, Sparkles } from "lucide-react";
import { Sparkle } from "@/components/brand/Sparkle";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { formatPaise } from "@/lib/format";
import { PACKAGES } from "@/lib/packages";
import { HeroShowcase } from "./HeroShowcase";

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
        className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_88%_18%,var(--color-blush-200),transparent_70%),radial-gradient(45%_40%_at_0%_95%,color-mix(in_oklab,var(--color-coral-300)_35%,transparent),transparent_70%),linear-gradient(180deg,var(--color-ivory-50),var(--color-blush-50))]"
      />

      <Container className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-12">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/75 py-1.5 pr-3.5 pl-2 text-[0.8125rem] font-bold text-plum-800 ring-1 ring-plum-800/10">
            <span className="grid size-5 place-items-center rounded-full bg-plum-800 text-coral-300">
              <Sparkle className="size-2.5" />
            </span>
            Personalised digital surprises
          </p>

          <h1 id="hero-title" className="mt-6 text-display-2xl text-plum-900">
            Turn Your Feelings Into <em className="font-wonk text-coral-700">Unforgettable</em> Experiences.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-muted">
            Create personalised animated reveals, interactive surprises and digital gifts for the people who
            matter most.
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
                <Icon className="size-4 text-coral-700" strokeWidth={2} aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <HeroShowcase />
      </Container>
    </section>
  );
}
