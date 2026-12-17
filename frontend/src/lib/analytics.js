/**
 * Lightweight analytics helper.
 * No-ops unless a capture function is attached to window (e.g. your own PostHog).
 */
export function capture(event, props = {}) {
  try {
    if (
      typeof window !== "undefined" &&
      window.posthog &&
      typeof window.posthog.capture === "function"
    ) {
      window.posthog.capture(event, props);
    }
  } catch {
    // Ignore analytics failures so UI never breaks.
  }
}
