# Noventra Technologies — website

The Noventra marketing site, service catalogue and careers centre, rebuilt from the
static HTML prototype as a production-grade **Next.js 16** application.

**Stack:** Next.js 16 (App Router — every page prerenders to static HTML) · React 19 ·
TypeScript (strict, `noUncheckedIndexedAccess`, typed routes) · Tailwind CSS 4 · self-hosted
fonts (Newsreader + IBM Plex) · `next/image` · zod · vitest.

---

## Quick start

```bash
npm ci
npm run dev          # http://localhost:3000

npm run check        # typecheck (next typegen + tsc) · eslint · vitest
npm run build        # production build (65 static routes)
npm start            # serve the production build
```

Node.js ≥ 20.9. Copy `.env.example` to `.env.local` to override defaults.

| Variable                 | Purpose                                                              |
| ------------------------ | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`   | Canonical origin, e.g. `https://noventra.com` (metadata, sitemap).   |
| `FORMS_WEBHOOK_URL`      | If set, validated submissions are POSTed here (see "Forms").         |
| `FORMS_WEBHOOK_TOKEN`    | Optional bearer token for the webhook.                               |
| `DATA_DIR`               | Where the default file store writes (default `.data/`).              |

---

## Project structure

```
app/                      Routes (one folder per page; [slug] = static params)
  layout.tsx              Fonts, theme script, header/footer, metadata defaults
  page.tsx                Home
  services/               Catalogue + services/[slug]
  careers/                Role board + careers/[slug] + careers/[slug]/apply + careers/apply
  legal/[slug]            Privacy · Terms · Security
  sitemap.ts robots.ts manifest.ts icon.svg
components/
  layout/                 Header, ServicesMenu (mega menu), MobileNav, ThemeToggle, NavLink
  ui/                     Design-system primitives: buttons, editorial lists, figures, Diagram
  forms/                  Field controls, useValidatedAction, useFormValues, the three forms
  careers/                RoleBoard (filters + search, URL-synced)
content/
  generated/              Machine-extracted from the original HTML — regenerate, don't edit
  services.ts             Typed service model (layers, promises, counts, prev/next)
  editorial.ts            Capabilities, principles, lifecycle, improvement, qualification
  careers.ts              Departments, regions, 16 roles, hiring process
  legal.ts                Three legal documents
  site.ts                 Company identity, navigation, footer
lib/
  routes.ts               Typed route helpers (`Href`, `routes.*`, `withQuery`)
  seo.ts                  Metadata builder + JSON-LD (Organization, Breadcrumb, Service, JobPosting)
  validation.ts           zod schemas shared by client and server; upload checks
  rate-limit.ts           In-memory sliding-window limiter
  forms/                  Submission pipeline, store adapters, server actions
  diagram.ts              SVG marker-id namespacing
tests/                    Content integrity · validation · form pipeline (40 tests)
scripts/                  extract_content.py, generate_content.py (see "Content pipeline")
```

### Routing notes

- Every route is statically prerendered; the only request-time work is form submission.
  Cache Components / Partial Prefetching are intentionally **not** enabled — this is a
  static site and the classic rendering path is the most predictable.
- Client components that read the URL (`usePathname`, `useSearchParams`) are small
  leaves; `useSearchParams` is wrapped in `<Suspense>` as Next.js requires.
- `typedRoutes` is enabled. Link props use the `Href` union from `lib/routes.ts`, which
  covers the static routes *and* the four dynamic patterns; typos are compile errors.

---

## Content pipeline

The eleven service records and fifteen SVG diagrams were **extracted programmatically**
from the original HTML (no copy-paste drift) and are regenerated with:

```bash
python3 -I scripts/extract_content.py <original-site-dir> work/extracted.json
python3 -I scripts/generate_content.py work/extracted.json content/generated
```

Every count shown on the site (services listed, ledger figures, capabilities) is
**computed from the data**, so a label can never disagree with its list. (The original
site labelled Managed AI Data Operations "18 services listed" while listing 17.)

**To edit content:** change `content/*.ts` (hand-authored) — never `content/generated/*`.
Add a service by adding a raw record and a short-name entry in `content/services.ts`;
navigation, footer, mega menu, sitemap, related links and prev/next all follow.
Add a role in `content/careers.ts`; its board entry, detail page, apply page and
`JobPosting` structured data appear automatically.

---

## Forms

All three forms (contact enquiry, expert-network interest, job application) share one
pipeline in `lib/forms/server.ts`:

1. **Honeypot** — a hidden field; if filled, respond as if successful and store nothing.
2. **Validation** — the same zod schema runs client-side (instant inline errors) and
   server-side (authoritative). Uploads are checked for size, extension *and* magic bytes.
3. **Rate limiting** — per IP and form kind (in-memory; swap for a shared store behind
   multiple instances). Only a hash of the IP is ever stored.
4. **Persistence** — through the `SubmissionStore` port:
   - `FileSubmissionStore` (default): JSON Lines under `DATA_DIR/submissions/` and
     uploads under `DATA_DIR/uploads/`, written with `0600` permissions.
   - `WebhookSubmissionStore` (when `FORMS_WEBHOOK_URL` is set): `multipart/form-data`
     POST with a `record` part (JSON) and, for applications, a `file` part.
     Bearer `FORMS_WEBHOOK_TOKEN` if configured; 8 s timeout.
5. **Receipt** — the visitor gets a reference (`APPLICATION-YYYYMMDD-XXXXXXXX`).

Form values are kept in React state (controlled inputs) so nothing a visitor typed is lost
on a validation error. Uploaded files are stored under generated names; the original
filename is kept only as metadata in the record.

---

## Design system

- **Tokens** live in `app/globals.css` (`@theme`): the original paper/ink/oxblood palette,
  fluid type scale, the two original breakpoints (760 px, 1100 px), and semantic
  `success` / `danger` colours for form states. Light/dark flips on `[data-theme]`;
  an inline script applies the saved or system preference before first paint.
- **Fonts** are self-hosted and declared with plain `@font-face` in `globals.css`
  (served from `public/fonts/`, preloaded from the layout). This keeps server and
  client markup identical — no loader-generated classes to hydrate. Newsreader's
  optical-size axis is preserved with `opsz-*` utilities, matching the original look.
- **Accessibility:** muted ink was darkened to meet WCAG AA (4.77:1) on paper; visible
  focus rings; skip link; `aria-current` navigation; disclosure-pattern mega menu
  (Escape closes and returns focus, closes on outside click/focus leave); mobile
  navigation is a modal `<dialog>`; reveal-on-scroll is progressive — content is
  visible by default and JavaScript only animates elements below the fold, so a
  scripting failure can never leave sections blank; `prefers-reduced-motion` respected.
- **Diagrams** are the original SVGs rendered through `<Diagram>`, which namespaces
  arrow-marker ids per instance (the source repeated `id="arr"` across diagrams).

---

## SEO

Per-page metadata with a title template, canonical URLs, Open Graph and Twitter cards;
JSON-LD for `Organization`, `WebSite`, `BreadcrumbList`, `Service` and `JobPosting`;
`sitemap.xml`, `robots.txt` and a web manifest. Set `NEXT_PUBLIC_SITE_URL` in production.

---

## Security

Strict headers are set in `next.config.ts`: CSP (`object-src 'none'`, `frame-ancestors
'none'`, `form-action 'self'`, no third-party scripts), `X-Content-Type-Options`,
`X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and HSTS.

The CSP allows inline scripts/styles because fully prerendered pages embed Next.js
bootstrap scripts. In development (`next dev`) it additionally allows `eval()`, which
React's development runtime requires — without it React cannot hydrate and interactive
controls (theme toggle, menus, forms) stop responding. If you prefer a nonce-based CSP,
drop static prerendering for the pages that need it and provide the nonce header per
request.

## Troubleshooting

| Symptom                                    | Cause / fix                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------- |
| Theme toggle, menus or forms do nothing     | Client scripts failed. Open the browser console; in dev, check the CSP allows `eval`. |
| Sections appear blank                      | Should not happen — content is visible without JavaScript. Hard-reload (Ctrl+F5). |
| "N Issues" badge in dev                    | Open it; it lists the console errors behind any problem.                        |
| Page not updating after a config change     | Stop the dev server, delete `.next`, start again.                               |

---

## Pre-launch checklist (content to review)

These are starting drafts and facts to confirm — not claims this codebase can verify:

- [ ] **Service count.** The original site lists **11** services (01–11). Confirm this is
      intended, or remove one in `content/services.ts` — everything else follows.
- [ ] **Careers roles** (`content/careers.ts`): 16 starter roles mapped to services. Edit
      titles, requirements, regions and posting dates; no salary or benefit claims are made.
- [ ] **Legal pages** (`content/legal.ts`): privacy policy, terms and security pages are
      structured drafts. Have counsel review them, fill in the governing law, retention
      periods and the registered company details.
- [ ] **Company details:** registered address, privacy contact and any social profiles
      (none are invented here).
- [ ] **Production runtime:** forms need a Node.js server (not static export). Point
      `DATA_DIR` at a persistent volume, or configure `FORMS_WEBHOOK_URL`.
- [ ] **Rate limiting** is per server instance; use your host's limiter in front of
      multi-instance deployments.

---

## Differences from the HTML prototype

| Area                | Change                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Careers             | New: role board with filters/search, 16 role pages, pre-filled application form, open application |
| Legal               | New pages for Privacy, Terms and Security (previously dead footer text)                      |
| Forms               | Real validation, upload, rate limiting, persistence and receipts (previously preview-only)   |
| Navigation         | Careers added; accessible mega menu; modal mobile sheet                                      |
| Counts              | Computed from data; the "18 services" label inconsistency is resolved                        |
| Accessibility       | AA muted ink, focus rings, skip link, heading outline, reduced motion, no-JS safety          |
| SEO                 | Metadata, canonical, JSON-LD, sitemap, robots, manifest, 404 page                           |
| Diagrams            | Per-instance marker ids (no duplicate ids on a page)                                         |
