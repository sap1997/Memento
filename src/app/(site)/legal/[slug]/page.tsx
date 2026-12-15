import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProsePage } from "@/components/layout/ProsePage";
import { LEGAL_DOCUMENTS, LEGAL_SLUGS, type LegalSlug } from "@/content/legal";
import { buildPageMetadata } from "@/lib/seo";

interface LegalPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

function isLegalSlug(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(value);
}

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isLegalSlug(slug)) return {};
  const doc = LEGAL_DOCUMENTS[slug];
  return buildPageMetadata({
    title: doc.title,
    description: doc.summary,
    path: `/legal/${slug}`,
  });
}

export default async function LegalPage({ params }: LegalPageProps) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();
  const doc = LEGAL_DOCUMENTS[slug];

  return (
    <ProsePage eyebrow="Legal" title={doc.title} intro={doc.summary} meta={doc.updated}>
      {doc.sections.map((section) => (
        <section key={section.heading}>
          <h2 className="text-display-md text-plum-900">{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="mt-3 text-[1.0625rem] leading-relaxed text-ink">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </ProsePage>
  );
}
