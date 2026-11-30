import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "center",
  tone = "dark",
  className,
}: SectionHeadingProps) {
  const light = tone === "light";
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("eyebrow", light ? "text-coral-300" : "text-coral-700")}>{eyebrow}</p>
      <h2
        id={id}
        className={cn("mt-3 text-display-lg", light ? "text-ivory-50" : "text-plum-900")}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-4 text-[1.0625rem] leading-relaxed", light ? "text-plum-200" : "text-ink-muted")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
