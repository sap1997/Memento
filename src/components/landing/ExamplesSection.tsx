import Link from "next/link";
import { OccasionIcon } from "@/components/icons/OccasionIcon";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { createHref } from "@/lib/create-flow";
import { EXAMPLE_GIFTS, type ExampleGift } from "@/lib/examples";
import { OCCASIONS, REVEAL_STYLES } from "@/lib/occasions";
import { PACKAGES } from "@/lib/packages";
import { ExampleScene } from "./ExampleScene";

function ExampleCard({ example }: { example: ExampleGift }) {
  const occasion = OCCASIONS[example.occasion];
  const pkg = PACKAGES[example.package];

  return (
    <article className="group flex h-full flex-col rounded-[1.6rem] bg-white p-2 shadow-soft ring-1 ring-line transition-shadow duration-500 hover:shadow-lift">
      <div
        role="img"
        aria-label={`Sample ${occasion.name.toLowerCase()} surprise for ${example.recipient} from ${example.sender}: ${example.excerpt}`}
        className="transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.012]"
      >
        <ExampleScene example={example} />
      </div>

      <div className="flex flex-1 flex-col px-3 pt-4 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg text-plum-900">
            <OccasionIcon occasion={occasion.id} className="size-5 text-coral-700 [--icon-fill:transparent]" />
            {occasion.name}
          </h3>
          <span className="rounded-full bg-plum-50 px-2.5 py-1 text-xs font-bold text-plum-700">{pkg.name}</span>
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          {REVEAL_STYLES[example.reveal].name} · from {example.sender}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            href={`/examples/${example.id}`}
            aria-label={`See sample: ${occasion.name} for ${example.recipient}`}
            className="inline-flex items-center rounded-full text-sm font-bold text-plum-800 underline-offset-4 hover:underline"
          >
            See sample
          </Link>
          <Link
            href={createHref({ occasion: example.occasion, package: example.package })}
            aria-label={`Create one like this: ${occasion.name}, ${pkg.name}`}
            className="inline-flex items-center gap-1.5 rounded-full text-sm font-bold text-coral-700 underline-offset-4 hover:underline"
          >
            Create one like this
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ExamplesSection() {
  return (
    <section id="examples" aria-labelledby="examples-title" className="overflow-hidden py-20 lg:py-28">
      <Container>
        <SectionHeading
          id="examples-title"
          eyebrow="Explore designs"
          title="See what they'll open"
          description="A few sample surprises. Yours will carry your names, your words and your photos."
        />
      </Container>

      <div className="mx-auto mt-12 w-full max-w-[76rem] sm:px-8">
        <ul
          className="no-scrollbar relative flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-6 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 lg:gap-6"
          aria-label="Sample surprises"
        >
          {EXAMPLE_GIFTS.map((example) => (
            <li key={example.id} className="relative w-[78%] max-w-[20rem] shrink-0 snap-start sm:w-auto sm:max-w-none">
              <ExampleCard example={example} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
