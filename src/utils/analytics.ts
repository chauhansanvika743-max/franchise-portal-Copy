export type ConsentChoice = 'accepted' | 'declined' | 'unset';

const CONSENT_KEY = 'kj_portal_analytics_consent_v1';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function getAnalyticsConsent(): ConsentChoice {
  try {
    const val = localStorage.getItem(CONSENT_KEY);
    if (val === 'accepted' || val === 'declined') return val;
  } catch {
    // Ignore storage error
  }
  return 'unset';
}

export function setAnalyticsConsent(choice: 'accepted' | 'declined'): void {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Ignore storage error
  }
  if (choice === 'accepted' && typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'consent_granted',
      timestamp: new Date().toISOString(),
    });
  }
}

export function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;
  if (getAnalyticsConsent() !== 'accepted') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    page_path: window.location.pathname,
    ...params,
  });
}
