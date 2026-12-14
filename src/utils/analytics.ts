declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type ConversionEventName =
  | 'lead_submit'
  | 'pdf_brochure_request'
  | 'membership_checkout'
  | 'membership_submit'
  | 'whatsapp_click'
  | 'call_click'
  | 'ai_chat_open'
  | 'emi_calculate';

const recentEventTimestamps = new Map<string, number>();

/**
 * Safely dispatches conversion telemetry to already-initialized GA4 or Meta Pixel trackers
 * with deduplication protection (ignores duplicate triggers within 1,500 ms).
 */
export function trackConversionEvent(
  eventName: ConversionEventName,
  paramsInput: Record<string, string | number | boolean> | string = {}
): void {
  if (typeof window === 'undefined') return;
  const params: Record<string, string | number | boolean> =
    typeof paramsInput === 'string' ? { label: paramsInput } : paramsInput;
  const dedupeKey = `${eventName}:${JSON.stringify(params)}`;
  const now = Date.now();
  const prev = recentEventTimestamps.get(dedupeKey) || 0;
  if (now - prev < 1500) return;
  recentEventTimestamps.set(dedupeKey, now);

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...params });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, params);
    }
  } catch {
    // Never interrupt UI interactions if analytics trackers are blocked
  }
}

export function getSafeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}
