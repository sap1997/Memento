import Link from "next/link";
import { cn } from "@/lib/cn";
import { LogoMark } from "./LogoMark";
import { Sparkle } from "./Sparkle";

interface WordmarkProps {
  className?: string;
  tone?: "color" | "light";
}

/** "wishora" set in Fraunces, with a sparkle in place of the dot on the i. */
export function Wordmark({ className, tone = "color" }: WordmarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "font-display font-soft text-[1.55rem] leading-none font-semibold tracking-[-0.035em]",
        tone === "light" ? "text-ivory-50" : "text-plum-800",
        className,
      )}
    >
      w
      <span className="relative inline-block">
        ı
        <Sparkle
          className={cn(
            "absolute top-[-0.02em] left-1/2 size-[0.36em] -translate-x-1/2",
            tone === "light" ? "text-coral-300" : "text-coral-500",
          )}
        />
      </span>
      shora
    </span>
  );
}

interface LogoProps {
  className?: string;
  tone?: "color" | "light";
  href?: string;
}

export function Logo({ className, tone = "color", href = "/" }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="Wishora — home"
      className={cn("group inline-flex items-center gap-2 rounded-full", className)}
    >
      <LogoMark
        tone={tone}
        className="size-8 transition-transform duration-500 ease-(--ease-spring) group-hover:-rotate-6 group-hover:scale-105"
      />
      <Wordmark tone={tone} />
    </Link>
  );
}
