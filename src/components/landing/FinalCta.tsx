import { AmbientParticles } from "@/components/objects/AmbientParticles";
import { GiftBox } from "@/components/objects/GiftBox";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="pb-20 lg:pb-28">
      <Container>
        <div className="grain relative overflow-hidden rounded-panel bg-plum-900 px-6 py-16 text-center [--occ-box:var(--color-coral-500)] [--occ-glow:var(--color-coral-400)] [--occ-ribbon:var(--color-gold-400)] sm:px-12 lg:py-24">
          <AmbientParticles effect="sparkles" count={16} seed={42} className="opacity-70" />
          <span
            aria-hidden="true"
            className="absolute bottom-[-30%] left-1/2 -z-10 size-[42rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-coral-500)_45%,transparent),transparent_65%)]"
          />

          <div className="relative mx-auto max-w-2xl">
            <div className="mx-auto w-28 [--float-rotate:-3deg] sm:w-32">
              <GiftBox state="lifting" className="w-full motion-safe:animate-float" />
            </div>
            <h2 id="final-cta-title" className="mt-6 text-display-xl text-ivory-50">
              Someone deserves a little <em className="font-wonk text-coral-300">magic</em> today.
            </h2>
            <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-plum-200">
              It takes about five minutes to make. They&rsquo;ll remember it for much longer.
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
