"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { OccasionIcon } from "@/components/icons/OccasionIcon";
import { ButtonArrow, ButtonLink } from "@/components/ui/Button";
import { createHref } from "@/lib/create-flow";
import { OCCASION_LIST } from "@/lib/occasions";
import { NAV_LINKS } from "@/lib/site";

/**
 * Full-screen mobile navigation built on the native <dialog> element, which
 * gives us focus trapping, Escape-to-close and inert background for free.
 */
export function MobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Open menu"
        aria-haspopup="dialog"
        className="grid size-10 place-items-center rounded-full text-plum-800 transition-colors hover:bg-plum-800/6 lg:hidden"
      >
        <Menu className="size-5.5" strokeWidth={1.8} />
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Site menu"
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ivory-50 p-0 text-ink backdrop:bg-plum-950/30 open:animate-fade-up lg:hidden"
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) close();
        }}
      >
        <div className="flex min-h-full flex-col px-5 pt-3 pb-8">
          <div className="flex h-12 items-center justify-between">
            <Logo />
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="grid size-10 place-items-center rounded-full text-plum-800 hover:bg-plum-800/6"
            >
              <X className="size-5.5" strokeWidth={1.8} />
            </button>
          </div>

          <nav aria-label="Mobile" className="mt-8">
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-2xl py-3 font-display text-[1.75rem] leading-tight text-plum-900 transition-colors hover:text-coral-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-10 eyebrow text-ink-muted">Popular moments</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {OCCASION_LIST.slice(0, 6).map((occasion) => (
              <li key={occasion.id}>
                <Link
                  href={createHref({ occasion: occasion.id })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-plum-800 ring-1 ring-line"
                >
                  <OccasionIcon occasion={occasion.id} className="size-4 [--icon-fill:transparent]" />
                  {occasion.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-10">
            <ButtonLink href="/create" size="lg" className="w-full">
              Create a Surprise
              <ButtonArrow />
            </ButtonLink>
            <p className="mt-3 text-center text-sm text-ink-muted">From ₹49 · Opens instantly, no app needed</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
