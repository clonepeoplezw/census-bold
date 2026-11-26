# Census Bold website

Static site built with Astro, GSAP, Lenis and Three.js. Hosted on Cloudflare Pages (project `census-bold`).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the built site locally |
| `node scripts/test-contact.mjs` | Test the contact endpoint (validation, delivery, failure cases) |
| `node scripts/audit.mjs links` | Check links, page titles, descriptions and structured data in `dist/` |
| `node scripts/audit.mjs form\|misc\|a11y` | Browser checks against a running preview (`QA_BASE=http://127.0.0.1:4321`) |
| `node scripts/qa.mjs audit` | Every page at seven screen sizes: console errors, overflow, hidden content |

## Deploying

```bash
npm run build
npx wrangler pages deploy dist --project-name census-bold --branch redesign-preview   # preview address
npx wrangler pages deploy dist --project-name census-bold --branch main               # live domain
```

The `main` branch serves `censusbold.co.zw`. Any other branch name gets its own `*.census-bold.pages.dev` preview address.

## Contact form delivery (required before going live)

`functions/api/contact.ts` handles `POST /api/contact`. It needs one delivery method, set as secrets on the Pages project:

```bash
# Option A: email through Resend
npx wrangler pages secret put RESEND_API_KEY --project-name census-bold
npx wrangler pages secret put CONTACT_TO --project-name census-bold      # where enquiries go
npx wrangler pages secret put CONTACT_FROM --project-name census-bold    # a sender on a domain verified in Resend

# Option B: forward each enquiry as JSON to a webhook (Zapier, Make, n8n, Slack)
npx wrangler pages secret put CONTACT_WEBHOOK_URL --project-name census-bold
```

With neither set, the endpoint returns 503 and the form tells the visitor to email or WhatsApp. It never shows a success message unless delivery succeeded.

## Analytics

IDs are read at build time from the variables in `.env.example` (GTM, GA4, Meta Pixel, LinkedIn, Search Console). No tag loads without an ID, and none loads before the visitor accepts the cookie notice. Events are listed in `src/scripts/track.ts`.

## Editing content

- Contact details, social links, booking link: `src/config/site.ts`
- Services: `src/data/services.ts`
- Work and concept studies: `src/data/work.ts`
- Insights articles: add a Markdown file to `src/content/insights/` (frontmatter fields are defined in `src/content.config.ts`)

## Images

- `brand-originals/` holds untouched copies of the official logo and flyers. `npm run assets:prepare` and `npm run assets:brand` regenerate the web versions.
- `src/assets/people/` and `src/assets/gen/` are AI-generated illustrations. The people shown are not Census Bold staff or clients, so they should not be captioned as such. Replace them with real photography when it is available.
