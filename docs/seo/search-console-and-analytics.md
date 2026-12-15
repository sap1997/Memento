# Google Search Console, Analytics & Bing setup

Wishora is ready for organic measurement. Complete these steps after the production domain (`wishora.in`) points at Vercel.

## 1. Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console) → Add property.
2. Prefer the **Domain** property (`wishora.in`) with DNS TXT verification via your registrar.
3. Alternate: **URL prefix** `https://wishora.in` and verify with the HTML meta tag or Google Analytics ownership (once GA is live).
4. Submit the sitemap: `https://wishora.in/sitemap.xml`.
5. Confirm `robots.txt` at `https://wishora.in/robots.txt` allows `/` and disallows `/g/`, `/s/`, `/api/`, `/recover`.
6. Use **URL Inspection** on:
   - `/`
   - `/birthday-surprise`
   - `/blog`
   - one private gift URL `/g/{id}` — expect **Excluded by ‘noindex’**.
7. Monitor Coverage, Performance and Experience weekly for the first 90 days.

## 2. Bing Webmaster Tools

1. Import the Search Console property, or verify with Bing’s DNS / meta options.
2. Submit the same sitemap URL.

## 3. Google Analytics 4

1. Create a GA4 property for Wishora (India, INR).
2. Copy the Measurement ID (`G-…`) into Vercel as `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
3. Redeploy. Scripts load only when this variable is set.
4. Default consent mode is **denied** for analytics/ads storage. Before enabling storage in India/EU, add a consent UI and call `gtag('consent', 'update', …)`.
5. Recommended GA4 conversions (mark as key events):
   - `builder_start`
   - `package_selected`
   - `checkout_started`
   - `purchase`
6. Never send gift message text, recipient names or photo URLs to analytics. First-party Wishora analytics already avoids that; keep GA events to package/occasion IDs only.

## 4. Google Tag Manager (optional)

Set `NEXT_PUBLIC_GTM_ID` only if you need non-GA tags. Prefer GA4 alone to reduce third-party script weight (Core Web Vitals).

## 5. Organic conversion tracking checklist

| Funnel step | How it is tracked |
| --- | --- |
| Organic landing visit | GA page_view + `organic_landing_view` (dataLayer when GA/GTM present) |
| Occasion / builder start | Deep link to `/create?occasion=…`; `builder_start` via marketing analytics helper |
| Package selection | Existing first-party `package_selected` + optional GA mirror |
| Checkout | First-party `checkout_started` |
| Purchase | First-party `payment_succeeded` — wire GA `purchase` from the sender success page when GA is enabled |

## 6. What must never appear in search or analytics

- `/g/*` gift content (names, messages, photos)
- `/s/*` sender dashboards
- `/recover`
- `/api/*`
- Draft builder state in localStorage
