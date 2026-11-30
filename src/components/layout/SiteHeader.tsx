"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { NAV_LINKS } from "@/lib/site";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 -mb-16 h-16 transition-[background-color,box-shadow,backdrop-filter] duration-500 lg:-mb-18 lg:h-18",
        scrolled
          ? "bg-ivory-50/88 shadow-[0_1px_0_var(--color-line)] backdrop-blur-lg backdrop-saturate-150"
          : "bg-transparent",
      )}
    >
      <Container className="flex h-full items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-full px-4 py-2 text-[0.9375rem] font-semibold text-ink-muted transition-colors hover:bg-plum-800/5 hover:text-plum-900"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <ButtonLink href="/create" className="h-10 px-4 text-sm sm:h-11 sm:px-5 sm:text-[0.9375rem]">
            <span className="sm:hidden">Create</span>
            <span className="hidden sm:inline">Create a Surprise</span>
            <ButtonArrow />
          </ButtonLink>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
