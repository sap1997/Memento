import Script from "next/script";

/**
 * Loads GA4 only when a measurement ID is configured. Consent mode defaults to
 * denied until you wire a consent banner for your jurisdiction.
 */
export function AnalyticsLoader() {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim();
  if (!gaId && !gtmId) return null;

  return (
    <>
      {gtmId ? (
        <Script id="gtm" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
          var s = document.createElement('script'); s.async = true;
          s.src = 'https://www.googletagmanager.com/gtm.js?id=${gtmId}';
          document.head.appendChild(s);
        `}</Script>
      ) : null}
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              ad_storage: 'denied',
              analytics_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              wait_for_update: 500
            });
            gtag('js', new Date());
            gtag('config', '${gaId}', { anonymize_ip: true, send_page_view: true });
          `}</Script>
        </>
      ) : null}
    </>
  );
}
