import Link from "next/link";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import type { BlogBlock } from "@/content/blog/articles";

export function ArticleBody({ blocks }: { blocks: readonly BlogBlock[] }) {
  return (
    <div className="space-y-6 text-[1.0625rem] leading-relaxed text-ink">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "p":
            return <p key={index}>{block.text}</p>;
          case "h2":
            return (
              <h2 id={block.id} className="scroll-mt-28 pt-6 font-display text-display-md text-plum-900">
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 id={block.id} className="scroll-mt-28 pt-2 font-display text-2xl text-plum-900">
                {block.text}
              </h3>
            );
          case "ul":
            return (
              <ul key={index} className="list-disc space-y-2 pl-5">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index} className="list-decimal space-y-2 pl-5">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            );
          case "tip":
            return (
              <aside key={index} className="rounded-card bg-blush-50 px-5 py-4 text-plum-900 ring-1 ring-blush-200">
                <p className="text-sm font-bold tracking-wide text-coral-700 uppercase">Tip</p>
                <p className="mt-1">{block.text}</p>
              </aside>
            );
          case "cta":
            return (
              <aside key={index} className="rounded-panel bg-plum-900 px-6 py-8 text-center text-ivory-50">
                <ButtonLink href={block.href} variant="light">
                  {block.label}
                  <ButtonArrow />
                </ButtonLink>
                {block.note ? <p className="mt-3 text-sm text-plum-200">{block.note}</p> : null}
                <p className="mt-2 text-xs text-plum-300">
                  Or browse{" "}
                  <Link href="/blog" className="underline underline-offset-2">
                    more guides
                  </Link>
                  .
                </p>
              </aside>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
