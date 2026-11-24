# Bakken Landscape: WordPress → Astro + Sanity rebuild

Status: **approved** 2026-11-24 (with optimizations in §5.9) · Date: 2026-11-24

## 1. Intent and why

Bakken Landscape is a grounds-maintenance company serving Chilliwack and the Fraser Valley (residential, commercial, strata). The new design positions it around maintenance ("Maintenance is all we do"). The current site runs on WordPress: a custom Gutenberg block theme with no SEO plugin. It has one job, which is to turn visitors into quote requests.

We are rebuilding it as:
- **Astro** for the frontend, implementing the new Figma designs.
- **Sanity** for content, so editors can change every piece of content without a developer.

Leads go into **HubSpot**. The rebuild must be at least as strong for SEO as today, and stronger where it can be: fast, structured, and with editors in control of the metadata.

## 2. Goals / non-goals / anti-goals

**Goals**
- Implement the Figma page **"Design 13/10/2026"** (file: *Bakken Landscape (Copy)*; the older "Final" page is superseded) faithfully on desktop, with a well-judged responsive layout down to 360px.
- Every piece of visible content is editable in Sanity. This includes the homepage sections and site-wide settings such as the rating, phone number, badges and service-area towns.
- Every current URL keeps working at the same path. No ranking is lost.
- Top-tier technical SEO and Core Web Vitals (Lighthouse ≥ 95 on all four categories, mobile).
- The quote form submits to HubSpot.
- A one-time migration of the existing WordPress content into Sanity.

**Non-goals**
- E-commerce, user accounts, multilingual, site search, a blog.
- A redesign. The Figma file is the design.

**Anti-goals** (failure even if it "works")
- Losing indexed URLs or meta, or shipping without redirects for anything that moves.
- Content hard-coded in components that editors then can't change.
- Heavy client JavaScript (a React-everywhere approach) that hurts Core Web Vitals.
- Facts that contradict each other across pages (the current site shows the Google rating as both 4.9 and 4.7, and two different response times). Each fact lives in one place.

## 3. Constraints

- Current site: `https://bakken-29225.roald-dfw.servebolt.cloud/` (staging/host URL; the production domain still needs confirming).
- Current URLs to preserve:
  - `/`, `/projects/`, `/contact-us/`
  - `/services/{slug}/` for 4 services: weekly maintenance, seasonal cleanups, snow & ice control, service work
  - `/{slug}/` for 7 project case studies, which are WP posts at the root
  - `/category/{slug}/` archives exist. Redirect them to `/projects/` (filtered, if possible).
- The footer link `/our-work/` appears to be dead. Redirect it to `/projects/`.
- The Figma designs are desktop only (1440px). There are no mobile frames. Frames: Homepage, Contact, Case study / project collection, Case Study / project, and one Service details frame per service (Weekly Maintenance, Seasonal Cleanups, Snow & Ice Control, Service Work).
- Fonts in the design: Google Sans Flex (headings and body) and Inter (UI and labels). Plus Jakarta Sans and Poppins appear only in a few places; fold them into the two main fonts.
- Colour palette from Figma:
  - greens `#0b140d #004a00 #1f652f #2b6b3f #eaf2ec`
  - neutrals `#fbfaf6 #f8f6f1 #f5f5f5 #ffffff`
  - text greys `#171a15 #454a41 #566158 #767c71`
- Customer PII (testimonial names and the like) stays in the CMS only. It is never hard-coded and never put in docs.

## 4. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **Astro (static) + Sanity**, with Studio hosted separately | Fastest pages, near-zero JS, simple. Visual live-preview is less mature than in Next.js. | **Chosen** by the user: content-led marketing site, SEO first. |
| Next.js + Sanity | Best visual editing. Ships React, so performance needs more tuning. | Rejected: app-level features aren't needed. |
| Keep WordPress, re-theme it | Least migration work. Keeps the WP maintenance and security overhead. | Rejected: the user wants Sanity. |

**Form destination:** HubSpot was chosen over Resend email and over Netlify/Formspree.

## 5. Decided parts of the how

### 5.1 Stack
- Astro (latest stable) with `output: 'static'`, TypeScript, and `@sanity/client` for build-time fetching. There is no React in the website.
- Sanity Studio is a **separate app** in the same repo (`/studio` folder, monorepo with npm workspaces), deployed with `sanity deploy` to `{name}.sanity.studio`. Schemas live in the studio package; GROQ result types are generated with `sanity typegen` and shared with the web package.
- Styling: CSS with design tokens as custom properties taken from Figma (Tailwind is acceptable if the builder prefers it). Self-hosted, subset, `font-display: swap` WOFF2 fonts, with the above-the-fold fonts preloaded.
- Images: Sanity image CDN through `@sanity/image-url`, emitting `srcset`, AVIF/WebP, explicit width and height, and lazy-loading below the fold.
- Hosting: **Vercel** (builder's call; Netlify is equivalent). A Sanity publish webhook triggers a rebuild.

### 5.2 Interactivity (islands only)
- Before/after drag slider (a vanilla TS custom element; keyboard-accessible range input).
- Mobile nav toggle.
- Quote form (vanilla TS).
- Project category filter on `/projects/`. Filter client-side with links to fallback category URLs, or with plain progressive enhancement.
- FAQ accordions use native `<details>`.

### 5.3 Content model (Sanity)

**Singletons**
- `siteSettings`: business name, phone, email, address, hours, Google rating (value and count), trust badges (label and icon), certification and membership logos, service-area towns, social links, footer text, default SEO and OG image, HubSpot portal ID and form GUID (public values).
- `homePage`: trust bar, hero (eyebrow banner, headline, sub, CTAs, image), services intro and service cards (references), audience section ("A maintenance plan for every kind of property": Residential / Commercial / Strata cards), how-it-works steps, why-Bakken / about block, "Our work" before/after (project reference), testimonials (references), badge strip, service-area block, FAQ (references), contact block copy, SEO.
- `projectsPage` and `contactPage`: hero copy, "by the numbers" stats, what-happens-next steps, FAQ references, SEO.

**Documents**
- `service` (exactly 4 in v1): title, slug, eyebrow (e.g. "Routine Care"), short description (for cards), hero, "what's included" items, how-it-works steps, testimonials (references), FAQ references, related projects (references; section heading editable, e.g. "Explore our maintenance projects"), CTA heading and text (unique per service), SEO. The service-area and "Explore our services" blocks are shared and come from settings and the service list.
- `project`: title, slug, category (reference), location, duration, hero image, brief (Portable Text), gallery ("Explore the space"), before and after images, scope-of-work list, phases (title, duration, text), stats (value and label), testimonial (reference), SEO.
- `projectCategory`: title, slug. Examples from Figma: Maintenance, Sports Turf, Hardscapes.
- `testimonial`: quote, attribution, location or type, rating, optional video URL and thumbnail.
- `faq`: question, answer (Portable Text), tags (for reuse per page or service).

**Reusable object:** `seo` with meta title, description, OG image, canonical override, and noindex.

### 5.4 Routes
| Route | Source | Figma frame |
|---|---|---|
| `/` | `homePage` | Homepage |
| `/services/[slug]/` | `service` | Service details/{name} (4 frames, one template) |
| `/projects/` | `projectsPage` + `project[]` | Case study / project collection |
| `/[slug]/` | `project` | Case Study / project |
| `/contact-us/` | `contactPage` | Contact |
| `/privacy/`, `/terms/` | generic `page` doc (simple Portable Text) | none (use a basic template in the site style) |

Root-level project slugs must not collide with the reserved slugs (`services`, `projects`, `contact-us`, `privacy`, `terms`). Enforce this with Studio slug validation.

### 5.5 SEO
- Per-page `<title>`, meta description, canonical, Open Graph and Twitter tags, with fallbacks from `siteSettings`.
- JSON-LD:
  - `LandscapingBusiness` (LocalBusiness) sitewide, with `areaServed` towns, phone, and `aggregateRating` from settings
  - `Service` on service pages
  - `FAQPage` wherever FAQs render
  - `BreadcrumbList`
  - `CreativeWork`/`Article` on projects
  - `Review` where testimonials are shown, as policy allows
- `@astrojs/sitemap` and `robots.txt`.
- Redirects file (`vercel.json`) for `/our-work/`, `/category/*`, and any WP leftovers (`/feed/`, `/wp-admin` → 410 or home).
- Semantic HTML: one H1 per page, landmarks, alt text required on images in Sanity, and WCAG 2.1 AA contrast and focus states.
- Performance budget: under 50KB of JS on content pages, LCP under 2.0s on mobile 4G, CLS under 0.05.

### 5.6 HubSpot form
- The browser POSTs to `https://api.hsforms.com/submissions/v3/integration/submit/{portalId}/{formGuid}`. This is a public endpoint with no secret, so the site stays static.
- The request sends the `hubspotutk` cookie (if the HubSpot tracking script is enabled), the page URI and the page name.
- Fields follow the Figma contact form. They map to the HubSpot form's field names, which are configured in `siteSettings` or code.
- The form validates client-side, shows inline errors, and shows a success state. It has a honeypot field plus **Cloudflare Turnstile**. Because HubSpot's public endpoint can't verify a Turnstile token, submissions go through one small serverless function (`/api/quote`, Vercel function via the Astro adapter, with only this route on-demand) that verifies Turnstile and then forwards to HubSpot. Consent text is configurable.
- The HubSpot tracking script loads only after consent or interaction, to protect Core Web Vitals.

### 5.7 Migration (lean)
- A small one-time Node script reads the WP REST API and creates the **skeleton**: 4 services and 7 projects with title, **the same slug**, category, featured and gallery images uploaded as Sanity assets (alt text kept), plus the 6 categories. Old body HTML is saved into a hidden `legacyBody` text field for editor reference, not converted.
- Structured content from the new design (included items, steps, stats, before/after, CTAs) is seeded from the Figma copy by a seed script, as **drafts** for editors to verify and publish.
- The script is idempotent (deterministic `_id`s such as `project-{slug}`), so it can be re-run safely.

### 5.8 Decisions from the builder check (author's calls, open to correction)
- **Project categories:** migrate the 6 existing WP categories as `projectCategory` docs: Hardscapes, Fencing, Sports Turf, Maintenance, Snow Removal, Facility Mgmt. `willow-creek-retreat` (currently Uncategorized) needs a category assigned by an editor. Some current assignments look wrong (the retail plaza is under Snow Removal), so editors review them in Studio.
- **Project filter:** client-side only on `/projects/`. There are no indexable filtered routes in v1 (7 projects don't justify them). `/category/{slug}/` → 301 to `/projects/?category={slug}`, which pre-selects the tab and has its canonical set to `/projects/`.
- **Eight vs four services:** resolved. The updated design has exactly 4 services, and "Meet the Founder" was removed from the design.
- **Ratings, reviews and stats:** `aggregateRating` and `Review` JSON-LD render only from real data. `siteSettings.rating` and each `testimonial` carry a `verified` boolean, and JSON-LD skips anything not verified. Figma placeholder stats and testimonials are seeded as **drafts**, not published. A content-review pass in Studio is a launch gate.
- **Launch:** assume the same production domain with a DNS swap. If the domain changes, add host-level 301s and a Search Console change of address.

### 5.9 Optimizations agreed after review
- Studio hosted separately (above): leaner site build, no React on the website.
- Lean migration (above): the skeleton plus Figma seeds instead of a full HTML-to-Portable-Text conversion.
- Turnstile + a serverless proxy on the form (above).
- **Risk: no mobile designs.** The builder designs the mobile layouts. A **designer review of the mobile layouts is a launch gate.**
- **Risk: limited live preview.** v1 has Vercel preview deployments only. Sanity visual editing (Presentation) is a v2 option.

### 5.10 Guardrails against later problems
- One repo, two packages (`web`, `studio`), pinned dependency versions, Node LTS, `.env.example` committed and secrets never committed.
- Separate Sanity datasets: `production` and `development`.
- CI on each PR runs typecheck, build, link check, a redirect test, and Lighthouse CI with budgets.
- Launch checklist:
  - crawl the old site and diff the URLs against the new sitemap
  - verify every 301
  - submit the sitemap in Search Console
  - confirm HubSpot test submissions
  - keep the WP host read-only for 30 days as a rollback

## 6. Left to the builder
- Component breakdown and file structure.
- The exact mobile layouts, which follow the desktop structure: stacked, with a sticky mobile "Get a Quote" CTA.
- Tailwind vs. plain CSS.
- Vercel vs. Netlify.
- The live-preview setup (Sanity Presentation tool with the Astro integration) is nice to have, not required for v1.
- The test approach: schema validation, link checks, Lighthouse CI, and a redirect test.

## 7. Open items (to confirm)
- Production domain.
- Sanity project (new or existing) and organization.
- HubSpot portal ID and form GUID, or create a new form.
