/**
 * Marketing measurement configuration.
 *
 * IDs come from environment variables at build time (see .env.example).
 * Nothing loads unless an ID is set AND the visitor has given consent, so the
 * site ships with zero third-party tracking by default.
 */
export const analytics = {
  gtmId: import.meta.env.PUBLIC_GTM_ID ?? '',
  ga4Id: import.meta.env.PUBLIC_GA4_ID ?? '',
  metaPixelId: import.meta.env.PUBLIC_META_PIXEL_ID ?? '',
  linkedInPartnerId: import.meta.env.PUBLIC_LINKEDIN_PARTNER_ID ?? '',
  searchConsoleVerification: import.meta.env.PUBLIC_GSC_VERIFICATION ?? '',
};

export const analyticsEnabled = Boolean(
  analytics.gtmId || analytics.ga4Id || analytics.metaPixelId || analytics.linkedInPartnerId,
);
