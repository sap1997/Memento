# Wishora 90-day organic growth plan

No ranking guarantees. This plan prioritises high-intent pages that can convert into Mini / Premium / Ultimate purchases in India first.

Volumes below are **UNVERIFIED** until measured in Google Keyword Planner and Search Console.

## Days 1–14 — Indexation & measurement

- Deploy with `NEXT_PUBLIC_SITE_URL=https://wishora.in`.
- Verify Search Console (domain property) and submit `/sitemap.xml`.
- Enable GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) + consent UI as required.
- Confirm `/g/*` is noindex and absent from the sitemap.
- Manually request indexing for: home, `/birthday-surprise`, `/birthday-surprise-for-girlfriend`, `/anniversary-surprise`, `/love-letter`, `/personalised-digital-gifts`, `/blog`, and the six published articles.
- Fix any crawl errors, soft 404s or duplicate titles reported by GSC.

## Days 15–45 — Strengthen commercial pages

- Improve CTR with title/description tests on the top 10 landings (keep one clear H1 and unique metas).
- Add 2–3 new relationship variants only if GSC shows demand (e.g. birthday for sister / best friend) — avoid thin clones.
- Publish 2 more blog posts from the planned list (husband/wife birthday ideas, digital proposal ideas).
- Build internal links from new posts into money pages.
- Collect first-party qualitative feedback (what searchers expected vs found) — no fabricated testimonials on-site.

## Days 46–90 — Authority & conversion

- Review Search Console queries; expand FAQs on pages that get impressions but low CTR or low conversion.
- Refresh the best-performing article (`updatedAt` + substantive additions).
- Compare landing → `/create` → checkout conversion by occasion in GA4 / first-party analytics.
- Start light digital PR: relationship/lifestyle blogs in India, college media, WhatsApp creator partners — link to specific landings, not only the homepage.
- Evaluate Bing + Google Discover eligibility for articles (strong titles, updated dates, original value).
- Re-run Lighthouse mobile on home + one landing + one article; keep LCP &lt; 2.5s.

## Ongoing content cadence

- 2 useful articles / month beats 8 thin ones.
- Every article must link to ≥1 commercial landing and a preselected `/create?occasion=…` CTA.
- Protect privacy: never publish real gift content, screenshots with private names, or indexed draft URLs.

## Success signals (measure, don’t invent)

- Impressions and clicks on commercial landings in GSC.
- Organic sessions → `builder_start` → `checkout_started` → `purchase`.
- Indexed page count matching sitemap (minus intentional noindex routes).
- Zero indexed `/g/` URLs.
