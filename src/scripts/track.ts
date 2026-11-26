/**
 * Thin, vendor-neutral event tracking.
 * Events are pushed to window.dataLayer (GTM / GA4 read from there) and
 * forwarded to Meta / LinkedIn only if those scripts were loaded after consent.
 * With no IDs configured this is a harmless no-op queue.
 */
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...a: unknown[]) => void;
    fbq?: (...a: unknown[]) => void;
    lintrk?: (...a: unknown[]) => void;
    cbTrack?: (event: string, params?: Params) => void;
    __cbMotion?: boolean;
  }
}

export function track(event: string, params: Params = {}) {
  const payload = { event, page_path: location.pathname, ...params };
  (window.dataLayer = window.dataLayer || []).push(payload);
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
  if (typeof window.fbq === 'function') {
    if (event === 'contact_form_submit') window.fbq('track', 'Lead');
    else if (event === 'whatsapp_click' || event === 'email_click' || event === 'phone_click') window.fbq('track', 'Contact');
    else window.fbq('trackCustom', event, params);
  }
}

export function initTracking() {
  window.cbTrack = track;

  // Declarative click tracking: <a data-track="cta_click" data-track-label="...">
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
    if (!el) return;
    track(el.dataset.track!, {
      label: el.dataset.trackLabel || el.textContent?.trim().slice(0, 60),
      href: el instanceof HTMLAnchorElement ? el.getAttribute('href') || undefined : undefined,
    });
  });

  // Page-type views
  const p = location.pathname;
  if (/^\/services\/[^/]+\/$/.test(p)) track('service_page_view', { service: p.split('/')[2] });
  if (/^\/work\/[^/]+\/$/.test(p)) track('project_view', { project: p.split('/')[2] });

  // Article engagement: fire once at 50% and 90% read depth
  const article = document.querySelector<HTMLElement>('[data-article]');
  if (article) {
    const fired = new Set<number>();
    const onScroll = () => {
      const r = article.getBoundingClientRect();
      const depth = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height));
      for (const mark of [50, 90]) {
        if (depth * 100 >= mark && !fired.has(mark)) {
          fired.add(mark);
          track('article_read_depth', { depth: mark, article: p.split('/')[2] });
        }
      }
      if (fired.size === 2) removeEventListener('scroll', onScroll);
    };
    addEventListener('scroll', onScroll, { passive: true });
  }
}
