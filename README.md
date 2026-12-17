# Wishora

Personalised digital surprises for life's special moments. *Make Every Feeling a Celebration.*

A sender picks an occasion and package, writes a message, adds photos, previews the exact experience, pays with Razorpay and gets a private link. The recipient opens it — no account — to a themed reveal: gift box or wax-sealed letter, birthday candles, Polaroid, gallery, a final yes/no question and an Ultimate finale. Ultimate surprises can unlock at a scheduled time.

| Package  | Price | Includes |
| -------- | ----- | -------- |
| Mini     | ₹49   | Themed reveal, message |
| Premium  | ₹99   | + 1 photo (Polaroid), days-together counter |
| Ultimate | ₹199  | + up to 5 photos (gallery), scheduled unlock, finale |

Prices are defined only on the server (`src/lib/packages.ts`); the browser never sends a price.

---

## Quick start (no accounts needed)

```bash
npm install
npm run dev          # http://localhost:3000
```

With no Supabase / R2 / Razorpay variables set, development uses **local drivers**:

- JSON-file database in `.data/local`
- Filesystem photo storage with HMAC-signed URLs
- A clearly labelled **simulated test checkout** (“Test mode” — no money moves). Its response is signed exactly like Razorpay's and verified by the same server code.

Local drivers are refused when `NODE_ENV=production` unless `WISHORA_LOCAL_MODE=1` (set only by the e2e test server). A production deployment without credentials returns `503` for the affected APIs and shows “Payments are temporarily unavailable” in the builder instead of pretending to work.

## Requirements

- Node.js 20.9+ (developed on Node 24), npm
- For production: a Supabase project, a Cloudflare R2 bucket, a Razorpay account, Vercel

---

## Architecture

```
Browser ──► Next.js App Router (Vercel, Node runtime)
              │  /api/*  route handlers — all reads/writes, validation (Zod), rate limits
              │  /g/[id] recipient page (server-rendered; reveals only paid + unlocked gifts)
              ├──► Supabase Postgres  (service-role key, server only; RLS denies anon/authenticated)
              ├──► Cloudflare R2       (S3 API via aws4fetch; presigned PUT, signed GET)
              └──► Razorpay            (Orders API, payment fetch/capture/refund, webhooks)
```

Key rules the code enforces:

- **Payment truth is server-side.** A gift becomes `paid` only via `wishora_mark_gift_paid` after the server verifies either the Checkout signature *and* fetches the payment from Razorpay, or a webhook whose HMAC matches the raw body. A browser success callback alone never marks a gift paid.
- **Idempotent.** Webhook event IDs are claimed once; marking paid is atomic and classifies repeats (`already_paid`), a second payment for the same gift (`duplicate` → refunded), or a wrong amount (`amount_mismatch` → refunded).
- **Recovery.** If the tab closes after paying, the sender page polls and reconciles with Razorpay; `/recover` finds a link from a payment ID plus the email/phone used to pay.
- **No leaks.** Unpaid/unknown/malformed IDs return the same 404. Paid-but-locked returns only `{ locked, unlock_at, server_now }`. Gift pages have generic titles and Open Graph images, `noindex`, `no-referrer` and `private, no-store`.
- **Sender auth** is a 256-bit edit token kept in the sender's browser; only its SHA-256 is stored.
- **Photos** are uploaded directly to R2 with a presigned PUT bound to type and size, then verified by magic bytes, decoded with pixel limits, auto-rotated, resized and re-encoded to WebP — which strips EXIF/GPS. Reads use 1-hour signed URLs.
- **User text** is normalised (control and bidi characters removed) and rendered only as React text — never HTML.

### File tree (main parts)

```
src/
  app/
    (site)/create/          Builder page
    (site)/s/[id]/          Sender page: share link, views, opened, answer, delete
    (site)/recover/         Lost-link recovery
    g/[id]/                 Recipient page (+ not-found, error)
    examples/[id]/          Sample experiences
    og/gift/                Generic Open Graph image
    api/
      gifts/                POST create
      gifts/[id]/           GET (sender with token | recipient), PATCH, DELETE
      gifts/[id]/status/    Payment status for the sender
      gifts/[id]/photos/    POST finalise · presign/ POST · [photoId]/ DELETE
      gifts/[id]/checkout/  POST create order · confirm/ POST verify
      gifts/[id]/events/    view / open / answer
      webhooks/razorpay/    Signed webhook
      events/               Allow-listed product analytics
      recover/              Link recovery
      cron/cleanup/         Retention job (Vercel Cron)
      dev/storage, dev/payments/simulate   Local drivers only (404 otherwise)
  components/
    create/                 Builder steps (pickers, details, photos, schedule, preview, review, test checkout)
    experience/             Recipient experience (GiftExperience, cake, typewriter, final question, gallery, finale, locked, expired)
    share/                  Share actions, sender dashboard, recovery
    objects/ brand/ landing/ layout/ ui/   Phase 1 design system
  lib/
    gift-schema.ts          Validation + package/occasion rules (shared by browser and server)
    builder.ts create-flow.ts unlock.ts text.ts retention.ts
    client/                 API client, vault (edit tokens), uploads, Razorpay loader
    server/
      env.ts services.ts    Configuration and driver selection
      gifts.ts              Gift use-cases
      payments/             Razorpay + local providers, signatures, settlement, webhooks
      storage/              R2 + local storage
      store/                Supabase + local store
      images.ts upload-token.ts rate-limit.ts analytics.ts cleanup.ts http.ts crypto.ts
supabase/migrations/        SQL schema, RLS, functions
tests/unit · tests/integration · tests/live · tests/e2e
```

---

## Production setup

Copy `.env.example` to `.env.local` (local) or add the same variables in Vercel → Project → Settings → Environment Variables. Everything except `NEXT_PUBLIC_*` is server-only.

| Variable | Required | Notes |
| -------- | -------- | ----- |
| `NEXT_PUBLIC_SITE_URL` | yes | e.g. `https://wishora.in` — used in share links |
| `WISHORA_SECRET` | yes | 32+ random chars (upload tokens, visitor hashing) |
| `CRON_SECRET` | yes | Vercel Cron sends it as a Bearer token |
| `ADMIN_STATS_SECRET` | no | Private visit counts at `/admin/stats?key=…` (16+ chars) |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | yes | service role is server-only |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | yes | |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | yes | `rzp_test_*` for test mode |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `R2_PUBLIC_ORIGIN` | no | intentionally unused (see `.env.example`) |
| `WISHORA_LOCAL_MODE`, `WISHORA_DATA_DIR`, `WISHORA_DISABLE_RATE_LIMITS` | no | local/e2e only — never set in production |

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

### 1. Supabase

1. Create a project (region close to India, e.g. Mumbai).
2. Apply the migration — either `supabase link --project-ref <ref> && supabase db push`, or paste `supabase/migrations/20261130000000_wishora_core.sql` into the SQL editor and run it.
3. Copy the Project URL and the **service_role** key (Settings → API) into `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

The migration creates `gifts`, `gift_photos`, `webhook_events`, `payment_events`, `analytics_events`, `gift_views`, `rate_limits`; enables RLS with **no policies** and revokes all access from `anon`/`authenticated`, so the public API key can read nothing. Functions (`wishora_mark_gift_paid`, `wishora_add_photo`, `wishora_record_view`, `wishora_rate_limit`) are executable only by `service_role`.

### 2. Cloudflare R2

1. Create a bucket (e.g. `wishora-photos`). **Do not** enable public access or a custom public domain.
2. Create an R2 API token with *Object Read & Write* on that bucket; copy the Access Key ID, Secret and your Account ID.
3. Bucket → Settings → **CORS policy** (browser uploads go straight to R2):

   ```json
   [
     {
       "AllowedOrigins": ["https://wishora.in", "https://www.wishora.in"],
       "AllowedMethods": ["PUT"],
       "AllowedHeaders": ["content-type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

   Add `http://localhost:3000` while testing locally against real R2.
4. Bucket → Settings → **Object lifecycle rules**: delete objects with prefix `tmp/` after 1 day (a safety net; the cleanup cron also removes them).

### 3. Razorpay

1. Dashboard → Account & Settings → API Keys → generate **test** keys (`rzp_test_…`) first. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Dashboard → Webhooks → Add:
   - URL: `https://<your-domain>/api/webhooks/razorpay`
   - Secret: a new random value → `RAZORPAY_WEBHOOK_SECRET`
   - Events: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`
3. Payment capture: automatic capture is recommended. If a payment arrives as `authorized`, the server captures it for the exact order amount.
4. Test with Razorpay's test cards / UPI (`success@razorpay`). The review step shows a “Test mode” banner whenever a `rzp_test_` key is configured.
5. Going live: complete KYC, generate live keys, create a separate live webhook, and update the three variables.

### 4. Vercel

1. Import the repository; framework preset *Next.js*; Node 20+.
2. Add all required variables for **Production** (and Preview, with test keys).
3. `vercel.json` schedules `/api/cron/cleanup` daily at 03:17 UTC; Vercel sends `Authorization: Bearer $CRON_SECRET` automatically.
4. Domains → add `wishora.in` (and `www`), then set `NEXT_PUBLIC_SITE_URL` to the canonical origin and update the R2 CORS origins and Razorpay webhook URL to match.
5. After deploying, verify:
   - `GET /api/gifts/AAAAAAAAAAAAAAAA` → 404 with `X-Robots-Tag: noindex`
   - `POST /api/dev/payments/simulate` → 404 (local drivers are off)
   - A ₹49 test-mode purchase reaches the share page and the recipient link opens in a private window
   - Razorpay → Webhooks shows successful deliveries

### Security checklist

- No secrets in the repo (`.env*` ignored except `.env.example`); service-role and R2 keys never use the `NEXT_PUBLIC_` prefix.
- Security headers in `next.config.ts`: HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, a restrictive `Permissions-Policy`; private routes add `noindex, nofollow, noarchive`, `Referrer-Policy: no-referrer` and `Cache-Control: private, no-store`. A Content-Security-Policy is not configured yet (it needs nonces for Next.js inline scripts plus Razorpay's checkout origins) — add one before launch if required.
- Rate limits (per hashed IP): create 10/h, update 120/h, checkout 20/h, presign 30/h, recovery 5/15 min, events 60/min.

---

## Local development against real services

Fill the Supabase, R2 and Razorpay **test** variables in `.env.local` and run `npm run dev`. Razorpay webhooks can't reach `localhost`; that's fine — the confirm endpoint and sender-page reconciliation settle payments without them. To exercise webhooks locally, expose the dev server with a tunnel (e.g. `cloudflared tunnel --url http://localhost:3000`) and register that URL as a test webhook.

---

## Tests

```bash
npm run typecheck
npm run lint
npm run test               # unit + integration (+ live, skipped by default)
npm run test:unit
npm run test:integration   # API routes end-to-end against local drivers; SQL migration in PGlite
npx playwright install chromium   # first time only
npm run test:e2e           # production build at 375, 390, 430 and 1440px with local drivers
```

- **Unit:** pricing, package/occasion rules, message validation (400 code points), text cleaning, unlock logic, IDs and tokens, Razorpay signatures (checked against an independent HMAC), upload tokens, image processing (EXIF/GPS stripped), builder logic, store payment transitions, WCAG contrast.
- **Integration:** every API route through its real handler — creation, retrieval, locked responses, paid-only visibility, photo authorisation and limits, checkout, confirm, webhook signatures/idempotency/refunds, reconciliation, analytics de-duplication, cleanup, recovery, rate limits. The Supabase migration is applied to PGlite (real Postgres) to test constraints, RLS denial for `anon`/`authenticated`, and the SQL functions.
- **E2E:** homepage → birthday → Premium → names/message → photo upload → preview → test payment → share page → fresh browser context → reveal (candles, message, photo) → sender sees 1 view; plus failed-then-retried payment, scheduled lock (HTML contains no private content), unpaid and invalid IDs, forged confirm, duplicate webhook, keyboard-only letter + final question, reduced motion, XSS-as-text, responsive overflow.
- **Live** (`tests/live`): set `WISHORA_LIVE_TESTS=1` plus real test credentials to check Supabase RPCs, R2 presigned PUT/signed GET and Razorpay order creation (test keys only). Skipped otherwise.

---

## SEO & organic growth

Marketing surfaces are indexable; private gift flows are not.

| Surface | Examples |
| --- | --- |
| Landings | `/birthday-surprise`, `/love-letter`, `/personalised-digital-gifts`, … (see `src/content/seo/landings.ts`) |
| Blog | `/blog` + articles in `src/content/blog/articles.ts` |
| Discovery | `/sitemap.xml`, `/robots.txt`, JSON-LD (Organization, WebSite, Product/Offer, FAQ, Article, Breadcrumb) |
| Docs | `docs/seo/keyword-map.md`, `docs/seo/search-console-and-analytics.md`, `docs/seo/90-day-growth-plan.md` |

Set `NEXT_PUBLIC_SITE_URL=https://wishora.in` in production, submit the sitemap in Search Console, and optionally set `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Gift routes (`/g/*`, `/s/*`, `/recover`, `/api/*`) stay `noindex`.

## Design system

Design tokens live in `src/app/globals.css` (`@theme`). Occasion themes live in `src/lib/occasions.ts` and are applied at runtime through `--occ-*` CSS variables via `themeStyle()`; every component inside a themed wrapper re-colours automatically. Unit tests enforce WCAG AA contrast for every theme and the core brand pairs.
