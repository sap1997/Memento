import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";

interface ProsePageProps {
  eyebrow: string;
  title: string;
  intro: string;
  meta?: string;
  children: ReactNode;
}

export function ProsePage({ eyebrow, title, intro, meta, children }: ProsePageProps) {
  return (
    <div className="bg-[radial-gradient(60%_30%_at_80%_0%,var(--color-blush-100),transparent_70%)] pt-28 pb-20 lg:pt-36 lg:pb-28">
      <Container className="max-w-3xl">
        <p className="eyebrow text-coral-700">{eyebrow}</p>
        <h1 className="mt-3 text-display-xl text-plum-900">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-muted">{intro}</p>
        {meta ? <p className="mt-3 text-sm font-semibold text-ink-subtle">{meta}</p> : null}
        <div className="mt-12 space-y-10">{children}</div>
      </Container>
    </div>
  );
}
