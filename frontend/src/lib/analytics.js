// Small PostHog wrapper — silently no-op if PostHog is not on window.
export function capture(event, props = {}) {
  try {
    if (typeof window !== "undefined" && window.posthog && typeof window.posthog.capture === "function") {
      window.posthog.capture(event, props);
    }
  } catch (_) { /* ignore */ }
}
