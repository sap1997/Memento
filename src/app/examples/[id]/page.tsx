import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GiftExperience } from "@/components/experience/GiftExperience";
import { ButtonArrow } from "@/components/ui/Button";
import { createHref } from "@/lib/create-flow";
import { EXAMPLE_GIFTS, exampleRenderData, getExample } from "@/lib/examples";
import { OCCASIONS } from "@/lib/occasions";
import { PACKAGES } from "@/lib/packages";
import { buildPageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return EXAMPLE_GIFTS.map((example) => ({ id: example.id }));
}

export async function generateMetadata({ params }: PageProps<"/examples/[id]">): Promise<Metadata> {
  const example = getExample((await params).id);
  if (!example) return {};
  return buildPageMetadata({
    title: `Sample ${OCCASIONS[example.occasion].name} surprise`,
    description: `See what a ${PACKAGES[example.package].name} ${OCCASIONS[example.occasion].name.toLowerCase()} surprise feels like to open.`,
    path: `/examples/${example.id}`,
  });
}

export default async function ExamplePage({ params }: PageProps<"/examples/[id]">) {
  const example = getExample((await params).id);
  if (!example) notFound();

  return (
    <main className="relative">
      <div className="fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3">
        <div className="flex max-w-full items-center gap-3 rounded-full bg-plum-950/88 py-1.5 pr-1.5 pl-4 text-sm text-ivory-50 shadow-lift backdrop-blur-md">
          <span className="truncate">
            <span className="font-bold">Sample</span>
            <span className="hidden sm:inline"> · {PACKAGES[example.package].name}</span>
          </span>
          <Link
            href={createHref({ occasion: example.occasion, package: example.package })}
            className="group/btn inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-ivory-50 px-4 font-bold text-plum-900"
          >
            Create yours
            <ButtonArrow />
          </Link>
        </div>
      </div>
      <GiftExperience gift={exampleRenderData(example)} mode="preview" fullHeight />
    </main>
  );
}
