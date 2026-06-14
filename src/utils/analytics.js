/* ============================================================
   ANALYTICS STUB
   Swap in Plausible / Fathom / PostHog as needed.
   ============================================================ */

export const track = (event, props = {}) => {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", event, props);
  }
  // Plausible:  window.plausible?.(event, { props });
  // PostHog:    window.posthog?.capture(event, props);
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.debug("[track]", event, props);
  }
};
