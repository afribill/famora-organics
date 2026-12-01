# Famora Organics

Static website for Famora Organics (RC 2727506) and its catering subsidiary,
Biere's Catering Hub.

## Deploying on Cloudflare Pages

- **Framework preset:** None
- **Build command:** *(leave empty)*
- **Build output directory:** `/`

Every push to `main` redeploys the site.

## Files

| Path | Purpose |
|---|---|
| `index.html` | The whole site — markup, styles, script and JSON-LD in one file |
| `logo.png` | Header and footer logo. Replace this file to change the logo |
| `img/` | Photography, WebP |
| `og-image.jpg` | 1200x630 preview shown when the link is shared |
| `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Browser and device icons |
| `site.webmanifest` | Icon and theme metadata for mobile |
| `robots.txt`, `sitemap.xml` | Crawler directives; both point at famoraorganics.com |
| `_headers` | Cloudflare Pages caching and security headers |

## Search and answer engines

- Canonical URL, description, Open Graph and Twitter card tags are in `<head>`
- JSON-LD at the end of `index.html` describes the Organization, the
  Biere's Catering Hub LocalBusiness, its service catalogue, and the FAQ
- `robots.txt` explicitly allows GPTBot, OAI-SearchBot, PerplexityBot,
  ClaudeBot and Google-Extended

If the domain ever changes, update the URLs in `<head>`, in the JSON-LD block,
in `robots.txt` and in `sitemap.xml`.

## Contact form

The form posts to the Pages Function in `functions/api/contact.js`, which emails
the inquiry through Cloudflare Email Service. If that call fails for any reason
— including before the variables below are set — the page falls back to opening
the visitor's email app with the inquiry filled in.

### Variables to set

Pages project > Settings > Variables and secrets:

| Name | Type | Value |
|---|---|---|
| `CF_ACCOUNT_ID` | plaintext | Cloudflare account ID |
| `CF_EMAIL_TOKEN` | secret | API token with the Email Sending permission |
| `INQUIRY_TO` | plaintext (optional) | Where inquiries arrive. Must be a verified destination address on the free plan |
| `INQUIRY_FROM` | plaintext (optional) | Sender address on a domain onboarded to Email Sending |

Redeploy after adding them — Pages only picks up variables on a new deployment.
