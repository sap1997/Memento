import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "light" | "occasion";
type Size = "md" | "lg";

const base =
  "group/btn inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-sans font-bold " +
  "transition-[background-color,color,box-shadow,transform] duration-300 ease-(--ease-soft) " +
  "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-plum-800 text-ivory-50 shadow-[0_10px_24px_-12px_rgb(57_24_50/0.7)] hover:bg-plum-700 " +
    "hover:shadow-[0_16px_32px_-14px_rgb(57_24_50/0.75)]",
  secondary:
    "bg-white/70 text-plum-800 ring-1 ring-plum-800/15 ring-inset hover:bg-white hover:ring-plum-800/30",
  ghost: "text-plum-800 hover:bg-plum-800/6",
  light: "bg-ivory-50 text-plum-900 hover:bg-white shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]",
  occasion:
    "bg-(--occ-accent) text-(--occ-accent-ink) shadow-[0_10px_24px_-14px_var(--occ-accent)] hover:brightness-110",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-13 px-7 text-base",
};

interface StyleProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function buttonClasses({ variant = "primary", size = "md", className }: Omit<StyleProps, "children">) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: StyleProps & ComponentProps<typeof Link>) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}

/** Arrow that nudges forward on hover of the parent button. */
export function ButtonArrow() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="size-4 transition-transform duration-300 ease-(--ease-soft) group-hover/btn:translate-x-0.5"
    >
      <path
        d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
