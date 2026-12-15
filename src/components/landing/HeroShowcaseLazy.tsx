"use client";

import dynamic from "next/dynamic";

const HeroShowcase = dynamic(() => import("./HeroShowcase").then((mod) => mod.HeroShowcase), {
  ssr: true,
  loading: () => (
    <div
      aria-hidden="true"
      className="aspect-[4/5] w-full max-w-lg rounded-[1.8rem] bg-gradient-to-br from-blush-100 to-ivory-100 ring-1 ring-line sm:aspect-[5/4] lg:max-w-none"
    />
  ),
});

/** Defers the heavy showcase bundle so the hero H1 can become LCP sooner. */
export function HeroShowcaseLazy() {
  return <HeroShowcase />;
}
