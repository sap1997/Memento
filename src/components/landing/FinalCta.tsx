import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { GiftBox } from "@/components/objects/GiftBox";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="pb-20 lg:pb-28">
      <Container>
        <div className="grain relative overflow-hidden rounded-panel bg-[linear-gradient(155deg,var(--color-plum-950),var(--color-plum-900)_45%,#2a1830)] px-6 py-16 text-center [--occ-box:#8b1e2d] [--occ-glow:var(--color-gold-400)] [--occ-ribbon:var(--color-gold-400)] sm:px-12 lg:py-24">
          <AmbientParticles effect="champagne" count={20} seed={42} className="opacity-75" />
          <span
            aria-hidden="true"
            className="absolute bottom-[-30%] left-1/2 -z-10 size-[42rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold-400)_40%,transparent),transparent_65%)]"
          />
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 -z-10 size-64 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold-200)_18%,transparent),transparent_70%)]"
          />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto w-28 [--float-rotate:-3deg] sm:w-32">
              <GiftBox state="lifting" className="w-full motion-safe:animate-float" />
            </div>
            <h2 id="final-cta-title" className="mt-6 text-display-xl text-ivory-50">
              Give them a surprise that feels <em className="font-wonk text-gold-200">royal</em>.
            </h2>
            <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-plum-200">
              Christmas, New Year, birthdays — five minutes to create, a keepsake they&rsquo;ll reopen.
            </p>
            <ButtonLink href="/create" variant="light" size="lg" className="mt-9">
              Create Your Surprise
              <ButtonArrow />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
