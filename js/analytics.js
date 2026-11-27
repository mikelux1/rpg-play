// TIANMING: THREE STARS OF FROST — Google Analytics 4 Event Helper
// Safely sends custom gameplay telemetry to GA4 whenever gtag.js is loaded.

export function trackEvent(eventName, params = {}) {
  try {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        app_version: "0.7-beta",
        ...params,
      });
    }
  } catch {
    // Analytics must never interrupt gameplay
  }
}
