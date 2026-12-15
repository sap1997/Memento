# Wishora SEO keyword map

Source of truth for page content: `src/content/seo/landings.ts` (16 landing pages).

> **Search volume status: ALL volumes below are `UNVERIFIED — validate in Google Keyword Planner / GSC`.**
> No volume, difficulty or CPC figure in this document has been measured. Keyword choices come from search-intent reasoning and product fit, not from tool data. Before investing in link-building or paid support, pull real numbers (Keyword Planner, then Search Console once pages are indexed) and update this file.

## How to read this document

- **Intent**: Informational (wants to learn or write something), Commercial (comparing or looking for ideas/options), Transactional (ready to create or buy).
- **Volume**: always `UNVERIFIED` until checked. Do not quote these to stakeholders.
- **Builder link**: deep link used by the primary CTA. Format: `/create?occasion=ID` or `/create?occasion=ID&package=premium`.
- Prices on all pages: Mini ₹49, Premium ₹99, Ultimate ₹199.

## Keyword → page mapping

| # | Page slug | Primary keyword | Secondary keywords | Primary intent | Volume | Builder deep link | Package hint |
|---|-----------|-----------------|--------------------|----------------|--------|-------------------|--------------|
| 1 | `birthday-surprise` | birthday surprise online | online birthday surprise; digital birthday gift; personalised birthday surprise; birthday surprise link; last minute birthday gift online | Commercial / Transactional | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=birthday&package=premium` | premium |
| 2 | `birthday-surprise-for-girlfriend` | birthday surprise for girlfriend | birthday gift for girlfriend online; romantic birthday surprise for girlfriend; long distance birthday surprise for girlfriend; birthday wish for girlfriend; digital birthday gift for girlfriend | Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=birthday&package=premium` | premium |
| 3 | `birthday-surprise-for-boyfriend` | birthday surprise for boyfriend | birthday gift for boyfriend online; digital birthday gift for boyfriend; birthday wishes for boyfriend; unique birthday surprise for boyfriend; birthday gift for boyfriend who has everything | Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=birthday` | mini |
| 4 | `birthday-surprise-for-wife` | birthday surprise for wife | birthday gift for wife online; birthday wishes for wife; romantic birthday surprise for wife; digital birthday gift for wife; birthday surprise for wife when you are away | Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=birthday&package=premium` | premium |
| 5 | `birthday-surprise-for-husband` | birthday surprise for husband | birthday gift for husband online; birthday wishes for husband; romantic birthday surprise for husband; digital birthday gift for husband; birthday gift for husband who has everything | Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=birthday&package=ultimate` | ultimate |
| 6 | `anniversary-surprise` | anniversary surprise online | digital anniversary gift; online anniversary surprise; anniversary surprise for couple; long distance anniversary surprise; anniversary message online | Commercial / Transactional | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=anniversary&package=premium` | premium |
| 7 | `anniversary-surprise-for-wife` | anniversary surprise for wife | anniversary gift for wife online; anniversary wishes for wife; digital anniversary gift for wife; romantic anniversary surprise for wife; wedding anniversary surprise for wife | Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=anniversary&package=premium` | premium |
| 8 | `anniversary-surprise-for-husband` | anniversary surprise for husband | anniversary gift for husband online; anniversary wishes for husband; digital anniversary gift for husband; romantic anniversary surprise for husband; photo anniversary gift for husband | Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=anniversary&package=ultimate` | ultimate |
| 9 | `love-letter` | love letter | love letter for boyfriend; love letter for girlfriend; how to write a love letter; romantic love letter; love letter ideas | Informational | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=i-love-you&package=premium` | premium |
| 10 | `online-love-letter` | send love letter online | online love letter; digital love letter; send a love letter to girlfriend online; send a love letter to boyfriend online; long distance love letter | Commercial / Transactional | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=i-love-you&package=premium` | premium |
| 11 | `apology-message` | apology message | sorry message for girlfriend; sorry message for boyfriend; how to say sorry; apology letter for friend; sorry message online | Informational | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=sorry` | mini |
| 12 | `thank-you-message` | thank you message | thank you message for mom; thank you message for teacher; thank you message for mentor; thank you gift online; digital thank you card | Informational / Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=thank-you` | mini |
| 13 | `proposal-surprise` | proposal surprise | digital proposal; online proposal idea; how to propose to girlfriend; how to propose to boyfriend; long distance proposal idea | Informational / Commercial | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=proposal&package=ultimate` | ultimate |
| 14 | `personalised-digital-gifts` | personalised digital gifts | digital gifts online india; online gift for someone far away; last minute digital gift; personalised online surprise; digital gift for girlfriend | Commercial (hub) | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create` (no occasion; `occasionId: null`) | premium |
| 15 | `friendship-surprise` | friendship surprise | gift for best friend online; friendship day surprise; digital gift for best friend; message for best friend; long distance friendship gift | Commercial / Informational | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=friendship&package=premium` | premium |
| 16 | `missing-you-message` | missing you message | long distance relationship gift; miss you message for boyfriend; miss you message for girlfriend; long distance surprise; online gift for long distance relationship | Informational | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=missing-you&package=premium` | premium |
| 17 | `christmas-surprise` | christmas surprise online | digital christmas gift; online christmas surprise; personalised christmas message; christmas gift for girlfriend online; last minute christmas gift digital | Commercial / Transactional | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=christmas&package=premium` | premium |
| 18 | `new-year-surprise` | new year surprise online | digital new year gift; online new year message; happy new year surprise; new year gift for girlfriend; midnight new year surprise | Commercial / Transactional | UNVERIFIED — validate in Google Keyword Planner / GSC | `/create?occasion=new-year&package=ultimate` | ultimate |

### Occasions without a dedicated landing page (yet)

| Occasion ID | Status | Note |
|-------------|--------|------|
| `congratulations` | No page | Candidate: `congratulations-surprise`. Only build if content can be genuinely distinct from `thank-you-message` and `personalised-digital-gifts` (e.g. graduation, promotion, new job, exam results angles). |
| `just-because` | No page | Low specific intent; covered by the hub (`personalised-digital-gifts`). Probably not worth a page. |
| `i-love-you` | Served by `love-letter` and `online-love-letter` | Two pages share this occasion on purpose; see cannibalisation notes. |
| `christmas` | Served by `christmas-surprise` | Dark forest + gold + snow theme. |
| `new-year` | Served by `new-year-surprise` | Midnight navy + champagne light theme. |

## Intent grouping

| Intent | Pages | Content emphasis |
|--------|-------|------------------|
| **Informational** (how to write / what to say) | `love-letter`, `apology-message`, `missing-you-message`, `proposal-surprise` (partly), `thank-you-message` (partly) | Writing guidance first, product as natural next step. Lower conversion rate expected; higher internal-link value. |
| **Commercial** (looking for ideas / options / a gift to buy) | `birthday-surprise-for-*`, `anniversary-surprise-for-*`, `friendship-surprise`, `personalised-digital-gifts`, `online-love-letter` | Persona-specific tone, package guidance, what the recipient sees. |
| **Transactional** (ready to create) | `birthday-surprise`, `anniversary-surprise`, `online-love-letter` | Clear price, preview-before-pay, fast CTA. |

Intent labels are hypotheses from keyword phrasing. Confirm against actual SERPs (what Google currently ranks for each query) before treating them as fixed.

## Cannibalisation risks

| Risk | Pages involved | Severity | Why | Mitigation |
|------|----------------|----------|-----|------------|
| **love-letter vs online-love-letter** | `love-letter`, `online-love-letter` | **High** | Same occasion (`i-love-you`), same product, near-identical searcher vocabulary ("love letter", "online love letter"). | Hard angle split: `love-letter` = *writing* (informational: structure, what to avoid, how to start). `online-love-letter` = *sending* (delivery, privacy, vs email vs handwritten, time zones). Keep titles/H1s distinct. Link each to the other with descriptive anchor text. After indexing, check GSC → Performance → Pages for the same queries landing on both; if they overlap heavily, set `online-love-letter` to canonicalise to `love-letter` (or merge) and 301 the weaker URL. |
| Birthday cluster internal overlap | `birthday-surprise` vs. the four `birthday-surprise-for-*` pages | Medium | Generic head term and persona terms share the same stem. | Head page targets "birthday surprise online" (generic, cross-persona). Persona pages target `for-<person>` long-tail only. Do not use "birthday surprise online" as a primary elsewhere. Link head page → each persona page with descriptive anchors. |
| Anniversary cluster internal overlap | `anniversary-surprise` vs. `anniversary-surprise-for-wife` / `-husband` | Medium | Same pattern as birthday. | Same mitigation. Wife/husband pages differ by voice (husband writing vs wife writing), not just a swapped noun. |
| Birthday for girlfriend/boyfriend vs wife/husband | Four birthday persona pages | Low–Medium | Searchers for "girlfriend" and "wife" may overlap on "romantic birthday surprise". | Girlfriend/boyfriend pages cover dating/long-distance/tone; wife/husband pages cover marriage, routine, and being away. Keep copy distinct. |
| `love-letter` vs `proposal-surprise` vs `anniversary-surprise` | Three letter-reveal pages | Low | Same experience (sealed envelope), different intent. | Keep each page's examples and writing guidance occasion-specific. |
| `missing-you-message` vs `online-love-letter` | Both mention long distance | Low–Medium | "Long distance love letter" could match either. | `online-love-letter` owns "long distance love letter" (secondary). `missing-you-message` owns "miss you message" and non-romantic distance (family, friends). |
| `apology-message` vs `thank-you-message` | Message-style pages | Low | Both use "message" in the primary keyword. | Different intent entirely; no action needed beyond monitoring. |
| `personalised-digital-gifts` (hub) vs everything | Hub vs all occasion pages | Medium | Broad commercial term could pull impressions away from occasion pages. | Hub targets only generic/commercial gifts terms. Do not repeat occasion primary keywords in its title or H1. |

## Internal linking plan

- Every page declares 6 `relatedSlugs`; all resolve to existing slugs.
- Hub `personalised-digital-gifts` receives links from most occasion pages and links out to the core occasion pages.
- `love-letter` ↔ `online-love-letter` must always cross-link (and both should link to the same builder deep link).
- Persona pages link up to their head page (`birthday-surprise`, `anniversary-surprise`) and across to the partner persona page.
- `relatedBlogSlugs` is intentionally unset: no blog article slugs were known when this was written. Add them once articles exist.

## Content guardrails (for editors)

- No fabricated testimonials, ratings, customer counts or "most popular" claims.
- Only claim product facts that are true in the builder: package prices and inclusions, 400-character message limit, 120-character closing question (letter reveal), 5 MB JPEG/PNG/WebP photos, scheduled unlock 5 minutes to 365 days ahead (Ultimate), 365-day availability after payment, unpaid drafts deleted after 48 hours, no app or login for recipients.
- Days-together counter only applies to occasions that ask for a since-date (anniversary, i-love-you, friendship, proposal, missing-you), and only in Premium/Ultimate. Do not mention a counter on birthday, sorry, thank-you, congratulations or just-because pages.
- Wishora does not send the gift to the recipient; the sender shares the private link themselves.

## Validation checklist (to do)

- [ ] Pull real search volumes in Google Keyword Planner for every primary keyword. Replace `UNVERIFIED` only with measured numbers and a date.
- [ ] Check live SERPs for each primary keyword and confirm the intent label.
- [ ] After launch, review Search Console queries per page; look for the same query ranking on two Wishora URLs.
- [ ] Decide whether to add `congratulations-surprise` once there is enough distinct content.
- [ ] Add `relatedBlogSlugs` when blog articles exist.
- [ ] Verify canonical URLs and sitemap entries for all `LANDING_SLUGS`.
- [ ] Confirm the `/create?occasion=ID&package=ID` deep links open the builder preselected (parsed by `parseCreateParams` in `src/lib/create-flow.ts`).
