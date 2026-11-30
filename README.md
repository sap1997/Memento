# Wishora

Personalised digital surprises for life's special moments. *Make Every Feeling a Celebration.*

## Status

**Phase 1 — Foundation and design.** Landing page, brand system, occasion picker and package picker, all using mock data. No database, payments or storage yet.

## Requirements

- Node.js 20.9 or newer (developed on Node 24)
- npm

## Run locally

```bash
npm install
cp .env.example .env.local   # optional in Phase 1
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

## Quality checks

```bash
npm run typecheck   # TypeScript (strict)
npm run lint        # ESLint (Next.js core-web-vitals + TypeScript rules)
npm run test        # Vitest unit tests (domain logic, WCAG contrast of every theme)
npx playwright install chromium   # first time only
npm run test:e2e    # Playwright at 375, 390, 430 and 1440px (builds and starts the app)
```

## Project structure

```
src/
  app/                 Routes (App Router). (site) group holds pages with header/footer.
  components/
    brand/             Logo mark, wordmark, sparkle motif
    objects/           Tactile, themeable objects: GiftBox, Envelope, Polaroid, Cake, particles
    landing/           Landing page sections
    create/            Create flow (occasion → package → review)
    occasions/         Shared occasion tile
    packages/          Shared package details
    layout/            Header, mobile menu, footer
    ui/                Button, Container, SectionHeading
  content/             Draft legal copy
  lib/                 Domain data and pure logic (occasions, packages, pricing, flow, theming)
tests/
  unit/                Vitest
  e2e/                 Playwright
```

## Design system

Design tokens live in `src/app/globals.css` (`@theme`). Occasion themes live in `src/lib/occasions.ts` and are applied at runtime through `--occ-*` CSS variables via `themeStyle()`; every component inside a themed wrapper re-colours automatically. Unit tests enforce WCAG AA contrast for every theme and the core brand pairs.
