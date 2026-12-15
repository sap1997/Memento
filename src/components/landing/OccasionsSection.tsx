import Link from "next/link";
import { OccasionTileVisual } from "@/components/occasions/OccasionTileVisual";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { createHref } from "@/lib/create-flow";
import { OCCASION_LIST } from "@/lib/occasions";

export function OccasionsSection() {
  return (
    <section id="occasions" aria-labelledby="occasions-title" className="py-20 lg:py-28">
      <Container>
        <SectionHeading
          id="occasions-title"
          eyebrow="Occasions"
          title="A surprise for every season"
          description="Christmas and New Year join birthdays, anniversaries and every feeling — each with its own palette, words and reveal."
        />

        <ul className="reveal mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {OCCASION_LIST.map((occasion) => (
            <li key={occasion.id}>
              <Link
                href={createHref({ occasion: occasion.id })}
                className="group block h-full rounded-card"
                aria-label={`${occasion.name} — ${occasion.blurb}. Start creating.`}
              >
                <OccasionTileVisual occasion={occasion} />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
