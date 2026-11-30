import { CheckCheck, Gift } from "lucide-react";
import type { ReactNode } from "react";
import { OccasionIcon } from "@/components/icons/OccasionIcon";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { OCCASIONS, type OccasionId } from "@/lib/occasions";
import { themeStyle } from "@/lib/theme";

function ChooseVignette() {
  const picks: Array<{ id: OccasionId; offset: string }> = [
    { id: "anniversary", offset: "translate-x-6 rotate-[5deg]" },
    { id: "sorry", offset: "-translate-x-5 -rotate-[4deg]" },
    { id: "birthday", offset: "translate-x-1" },
  ];
  return (
    <div className="relative grid h-full place-items-center">
      {picks.map(({ id, offset }, index) => {
        const occasion = OCCASIONS[id];
        return (
          <span
            key={id}
            style={{ ...themeStyle(occasion.theme), top: `${18 + index * 20}%` }}
            className={`occasion-surface absolute flex items-center gap-2 rounded-full py-2 pr-4 pl-2 text-sm font-bold shadow-soft ring-1 ring-black/5 ${offset}`}
          >
            <span className="grid size-7 place-items-center rounded-full bg-(--occ-surface) text-(--occ-accent) [--icon-fill:transparent]">
              <OccasionIcon occasion={id} className="size-4.5" />
            </span>
            {occasion.name}
          </span>
        );
      })}
    </div>
  );
}

function PersonaliseVignette() {
  return (
    <div className="flex h-full justify-center px-4 pt-6">
      <div className="h-fit w-full max-w-[15rem] rounded-2xl bg-white p-4 shadow-soft ring-1 ring-line">
        <p className="text-[0.6875rem] font-bold tracking-[0.14em] text-ink-muted uppercase">For</p>
        <p className="mt-0.5 font-display text-lg text-plum-900">Riya</p>
        <div className="mt-3 h-px bg-line" />
        <p className="mt-3 text-[0.6875rem] font-bold tracking-[0.14em] text-ink-muted uppercase">Message</p>
        <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink">
          Another year of you is the best gift the world got
          <span className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-coral-600 motion-safe:animate-pulse" />
        </p>
        <div className="mt-3 flex gap-1.5">
          <span className="size-9 rounded-lg bg-[linear-gradient(160deg,#ec6a50,#7a4168)]" />
          <span className="size-9 rounded-lg bg-[linear-gradient(160deg,#8fc7dc,#fde2c6)]" />
          <span className="grid size-9 place-items-center rounded-lg border border-dashed border-plum-300 text-plum-400">
            +
          </span>
        </div>
      </div>
    </div>
  );
}

function ShareVignette() {
  return (
    <div className="grid h-full place-items-center px-4">
      <div className="w-full max-w-[15rem] rounded-2xl rounded-br-md bg-[#e7f6df] p-1.5 shadow-soft">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/80 p-2">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-coral-500 text-white">
            <Gift className="size-5" strokeWidth={1.8} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[0.8125rem] font-bold text-plum-900">A surprise for you, Riya</span>
            <span className="block truncate text-xs text-ink-muted">wishora.in/g/q7Kd2mX9pLwA</span>
          </span>
        </div>
        <p className="px-2 pt-2 text-[0.8125rem] text-ink">Open this when you have a minute ✨</p>
        <p className="flex items-center justify-end gap-1 px-2 pb-0.5 text-[0.6875rem] text-ink-muted">
          9:41 <CheckCheck className="size-3.5 text-[#3a8fd8]" strokeWidth={2.2} aria-label="Read" />
        </p>
      </div>
    </div>
  );
}

const STEPS: Array<{ title: string; body: string; vignette: ReactNode }> = [
  {
    title: "Choose your moment",
    body: "Birthday, anniversary, an apology or just because — pick the feeling and a package that fits.",
    vignette: <ChooseVignette />,
  },
  {
    title: "Personalise your surprise",
    body: "Add their name, your words and photos. Preview the exact experience they'll open before you pay.",
    vignette: <PersonaliseVignette />,
  },
  {
    title: "Share the happiness",
    body: "Get a private link and send it on WhatsApp or Instagram. They open it instantly — no app, no login.",
    vignette: <ShareVignette />,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="py-20 lg:py-28">
      <Container>
        <div className="rounded-panel bg-ivory-100 px-5 py-14 ring-1 ring-line sm:px-10 lg:px-14 lg:py-20">
          <SectionHeading
            id="how-title"
            eyebrow="How it works"
            title="Three steps to a moment they'll keep"
            description="Most surprises take about five minutes to make."
          />

          <ol className="mt-14 grid gap-5 lg:grid-cols-3 lg:gap-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="reveal flex flex-col rounded-card bg-ivory-50 p-2 ring-1 ring-line">
                <div className="h-48 overflow-hidden rounded-[1.125rem] bg-[radial-gradient(80%_70%_at_50%_40%,var(--color-blush-100),var(--color-ivory-100))]">
                  {step.vignette}
                </div>
                <div className="flex gap-4 p-4 pt-5">
                  <span className="font-display text-[2.5rem] leading-none font-light text-coral-700 italic" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-xl text-plum-900">
                      <span className="sr-only">Step {index + 1}: </span>
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-muted">{step.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
