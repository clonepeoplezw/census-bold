/**
 * Single source of truth for brand facts and contact details.
 * Every value here was taken from the live censusbold.co.zw site or the
 * official brand documents. Do not add details that are not confirmed.
 */
export const site = {
  name: 'Census Bold',
  parent: 'Clone People',
  url: 'https://censusbold.co.zw',
  tagline: 'Marketing Smarter. Growing Faster.',
  positioning: 'AI-powered growth for modern businesses.',
  description:
    'Census Bold is a growth agency in Harare, Zimbabwe. Digital marketing, creative production and intelligent growth systems for modern businesses.',
  locality: 'Harare',
  country: 'Zimbabwe',
  countryCode: 'ZW',

  email: 'hello@censusbold.co.zw',
  phone: { display: '+263 882 917 937', href: 'tel:+263882917937' },
  whatsapp: {
    display: '+263 78 017 5535',
    href: 'https://wa.me/263780175535?text=' +
      encodeURIComponent("Hi Census Bold, I'd like to talk about growing my business."),
  },

  /**
   * Social profiles. The previous site shipped these as unfilled placeholders,
   * so none are confirmed. Add `{ label, href }` entries here and they appear
   * in the footer, the contact page and the Organization schema automatically.
   */
  socials: [] as { label: string; href: string }[],

  /** Optional scheduling link (Calendly, Cal.com, ...). Empty = not shown. */
  bookingUrl: '',
} as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Services', href: '/services/' },
  { label: 'Work', href: '/work/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'Contact', href: '/contact/' },
] as const;
