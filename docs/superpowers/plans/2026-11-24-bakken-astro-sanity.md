# Bakken Landscape: Astro + Sanity Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Bakken Landscape WordPress site with a static Astro site whose content lives in Sanity. Keep every URL, send leads to HubSpot, and reach Lighthouse ≥ 95.

**Architecture:** One git repo with npm workspaces:
- `apps/studio`: Sanity Studio and schemas, deployed separately with `sanity deploy`.
- `apps/web`: static Astro site that fetches content at build time with `@sanity/client`. It has one on-demand Vercel function, `/api/quote`.
- `scripts/migrate`: the one-time WordPress skeleton import and the Figma seed.

Publishing in Sanity fires a webhook that triggers a Vercel rebuild.

**Tech Stack:** Node 22 LTS, TypeScript (strict), Astro (current stable) with `@astrojs/vercel` and `@astrojs/sitemap`, Sanity (current stable) with `sanity typegen`, `@sanity/client`, `@sanity/image-url`, Vitest, Playwright, `@lhci/cli`, `linkinator`, Cloudflare Turnstile, HubSpot Forms API v3.

**Spec:** `docs/superpowers/specs/2026-11-24-bakken-astro-sanity-design.md`

## Global Constraints

- Design source: Figma page **"Design 13/10/2026"** in *Bakken Landscape (Copy)*. Desktop frames are 1440px wide. Mobile layouts are designed by the builder down to 360px.
- URLs kept exactly as they are:
  - `/`, `/projects/`, `/contact-us/`
  - `/services/{slug}/` for the 4 services
  - `/{slug}/` for the 7 projects
  - `/privacy/`, `/terms/`
- Trailing slashes are always used (`trailingSlash: 'always'`).
- Reserved root slugs that a project may not use: `services`, `projects`, `contact-us`, `privacy`, `terms`, `api`.
- Fonts: Google Sans Flex (headings and body) and Inter (UI and labels), self-hosted as WOFF2, subset, `font-display: swap`. No Poppins or Plus Jakarta Sans.
- Colour tokens:
  - `--green-950:#0b140d`, `--green-800:#004a00`, `--green-700:#1f652f`, `--green-600:#2b6b3f`, `--green-50:#eaf2ec`
  - `--cream:#fbfaf6`, `--cream-2:#f8f6f1`, `--grey-50:#f5f5f5`, `--white:#ffffff`
  - `--ink:#171a15`, `--ink-2:#454a41`, `--muted:#566158`, `--muted-2:#767c71`
- The website has no React or UI framework. Interactivity is vanilla TS custom elements only.
- Budgets:
  - under 50KB of JS on content pages (excluding the Turnstile script, which loads only once the form is visible)
  - LCP under 2.0s on mobile
  - CLS under 0.05
  - Lighthouse ≥ 95 in all four categories
- Rating, `Review` and `aggregateRating` JSON-LD render **only** when `verified === true`.
- Customer PII (testimonial names and the like) lives only in Sanity. It is never hard-coded in source, tests or fixtures; fixtures use invented names.
- Secrets live only in env vars. `.env.example` is committed and `.env` is gitignored.
- Sanity datasets: `production` and `development`.
- Copy for the seed comes from the Figma frames verbatim.

### Responsive & design protocol (applies to every component and page)
- **Supported widths: 320px to 2560px, with no horizontal scroll at any width.**
  - Test viewports: 320, 360, 390, 768, 1024, 1280, 1440, 1920.
  - Landscape phone: 844×390.
- **Breakpoints** (mobile-first, `min-width`): `--bp-sm: 640px`, `--bp-md: 768px`, `--bp-lg: 1024px`, `--bp-xl: 1280px`. Use container queries for cards and grids that appear in different widths.
- **Layout:**
  - Content max width 1280px (matches the Figma content column inside 1440).
  - Side gutter `clamp(16px, 4vw, 80px)`.
  - Above 1440px the content centres and backgrounds go full bleed.
  - Sections never use fixed heights.
- **Fluid type and spacing:** `clamp()` scales are derived from the Figma desktop sizes.
  - Display: 48px desktop → 32px at 360.
  - h2: 40 → 28.
  - Body: 16 → 15, never below 14 for UI labels.
  - The 11px trust-bar text stays at 11px minimum but scrolls horizontally as a marquee on mobile.
  - Section spacing `clamp(56px, 8vw, 120px)`.
- **Mobile adaptations** of the desktop frames:
  - Grids collapse: 4 columns → 2 → 1.
  - Text and image split sections stack with the image first.
  - The before/after slider stays full width with a 44px drag handle.
  - Testimonial and project rows become horizontal scroll-snap carousels under 768px.
  - The nav becomes the `<mobile-nav>` drawer under 1024px.
  - The sticky "Get a Quote" bar appears under 768px.
- **Touch and input:**
  - Tap targets ≥ 44×44px.
  - Form inputs have a 16px font size (prevents iOS zoom) and the correct `type`, `inputmode` and `autocomplete` values.
  - Hover effects are wrapped in `@media (hover:hover)`.
- **Images:** every image gets a responsive `sizes` value and width and height to reserve space. Art-directed crops on mobile use the Sanity hotspot. The hero image is `priority`.
- **Accessibility (WCAG 2.1 AA):**
  - Contrast ≥ 4.5:1 for text (≥ 3:1 for large text and UI).
  - A visible `:focus-visible` ring (2px `--green-600`, offset 2px).
  - A skip link, landmarks, one `h1`, and heading levels in order.
  - `prefers-reduced-motion` disables the marquee, carousels' smooth scroll and transitions.
  - Text resizes to 200% without loss.
- **Design fidelity:**
  - Every component is built from the Figma node (figma-bridge `get_design_context` and `get_screenshot`), never by eye.
  - Spacing comes from a 4px scale (`--space-1..16`), radii and shadows from tokens.
  - No hard-coded colours or font sizes outside `tokens.css`.
  - At 1440px each page is visually compared against its Figma frame before the task is closed.
- **Implementation skill:** load `ui-ux-design-lead` before building components (Tasks 6–11).

## Review Focus

1. **A project slug colliding with a reserved route.** Studio rejects it, and the web build fails loudly instead of silently overwriting a page. Tests: Task 2 (validator) and Task 9 (build assert).
2. **Missing optional content** (no gallery, no testimonials, no FAQ, no before/after). The section is omitted, the page still builds, and no empty heading shows. Test: Task 5 (`Section` render-guard) and Task 7 (home fixture with empties).
3. **Quote form failures** (Turnstile fails, HubSpot returns 4xx/5xx or times out, double submit, JS disabled). The user always sees a clear message with the phone number, the button is disabled while sending, and the no-JS POST still works. Tests: Task 11.
4. **Every screen size (320px to 2560px, plus landscape phone).** No horizontal scroll, no overlapping or clipped text, the nav is reachable, a sticky "Get a Quote" button under 768px, and tap targets ≥ 44px. Tests: `tests/e2e/responsive.spec.ts` (Task 6) loops over every route × every test viewport. It asserts `scrollWidth <= innerWidth` and that no element overflows its section, uses axe-core to find no serious or critical violations, and takes visual snapshots at 360, 768 and 1440 (Task 14 runs it in CI).
5. **Old WordPress URLs** (`/our-work/`, `/category/x/`, `/feed/`, `/wp-admin/`, `/?p=123`). Each redirects to a sensible page or returns 410, never 404s on a previously indexed URL. Test: Task 12 redirect test.

---

## File Structure

```
bakken-astro/
  package.json                 # workspaces: apps/*, scripts/*
  .nvmrc  .gitignore  .env.example  .github/workflows/ci.yml
  apps/studio/
    sanity.config.ts  sanity.cli.ts  structure.ts
    schemas/index.ts
    schemas/objects/{seo,imageWithAlt,step,stat,includedItem,badge}.ts
    schemas/documents/{service,project,projectCategory,testimonial,faq,page}.ts
    schemas/singletons/{siteSettings,homePage,projectsPage,contactPage}.ts
    lib/validation.ts           # reservedSlugValidator, requireAltText
    tests/validation.test.ts
  apps/web/
    astro.config.mjs  vercel.json  lighthouserc.json
    src/lib/sanity.ts           # client + typed fetch
    src/lib/queries.ts          # all GROQ queries
    src/lib/image.ts            # urlFor, buildSrcSet
    src/lib/seo.ts              # resolveSeo()
    src/lib/jsonld.ts           # JSON-LD builders
    src/lib/hubspot.ts          # toHubSpotPayload()
    src/sanity.types.ts         # generated by sanity typegen
    src/styles/{tokens.css,base.css}
    src/fonts/*.woff2
    src/layouts/BaseLayout.astro
    src/components/            # one file per section (see Task 6)
    src/elements/{before-after.ts,mobile-nav.ts,quote-form.ts,project-filter.ts}
    src/pages/index.astro
    src/pages/services/[slug].astro
    src/pages/projects/index.astro
    src/pages/[slug].astro      # projects at root AND generic pages
    src/pages/contact-us.astro
    src/pages/404.astro
    src/pages/api/quote.ts      # prerender = false
    src/pages/robots.txt.ts
    tests/unit/*.test.ts  tests/e2e/*.spec.ts  tests/fixtures/*.json
  scripts/migrate/
    import-wp.ts  seed-figma.ts  transform.ts  seed-data/*.json
    tests/transform.test.ts
```

---

### Task 1: Repo scaffold and tooling

**Files:**
- Create: `package.json`, `.nvmrc` (`22`), `.gitignore`, `.env.example`, `apps/studio/*` (via `npm create sanity@latest -- --template clean --typescript --dataset development --output-path apps/studio`), `apps/web/*` (via `npm create astro@latest apps/web -- --template minimal --typescript strict`), `.github/workflows/ci.yml`

**Interfaces:**
- Produces: root scripts `npm run dev:web`, `npm run dev:studio`, `npm run build`, `npm run test`, `npm run typecheck`, `npm run typegen`.
- `.env.example` keys:
  - `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`, `SANITY_API_READ_TOKEN`, `SANITY_API_WRITE_TOKEN`
  - `PUBLIC_SITE_URL`
  - `PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
  - `HUBSPOT_PORTAL_ID`, `HUBSPOT_FORM_GUID`

- [ ] **Step 1:** `git init` in `C:\Users\User\Desktop\bakken-astro`. Run both scaffolders. Pin every dependency to an exact version (`npm pkg set` or remove the `^`).
- [ ] **Step 2:** Add Vitest to both apps and Playwright to web. Add the root scripts above. In `apps/web/astro.config.mjs` set `site: process.env.PUBLIC_SITE_URL`, `trailingSlash: 'always'`, `output: 'static'`, `adapter: vercel()`, `integrations: [sitemap()]`.
- [ ] **Step 3:** CI workflow (`ci.yml`): on PR, run `npm ci`, `npm run typecheck`, `npm run test`, `npm run build`.
- [ ] **Step 4: Verify.** Run `npm run build && npm run test`. Expected: both apps build and the test suites pass (no tests yet means vitest `--passWithNoTests`).
- [ ] **Step 5: Commit** `chore: scaffold monorepo with astro web and sanity studio`

---

### Task 2: Sanity schemas and validation

**Files:**
- Create: everything under `apps/studio/schemas/**` and `apps/studio/lib/validation.ts`
- Test: `apps/studio/tests/validation.test.ts`

**Interfaces:**
- Produces:
  - `RESERVED_SLUGS: readonly string[]`
  - `isReservedSlug(slug: string): boolean`
  - `reservedSlugValidator(rule)` (Sanity custom validation that returns an error string for a reserved or duplicate root slug)
- Document type names: `service`, `project`, `projectCategory`, `testimonial`, `faq`, `page`, `siteSettings`, `homePage`, `projectsPage`, `contactPage`.
- Object type names: `seo`, `imageWithAlt`, `step`, `stat`, `includedItem`, `badge`.
- Field names follow spec §5.3, plus:
  - `project.legacyBody` (text, hidden)
  - `testimonial.verified` (boolean, default false)
  - `siteSettings.rating { value:number, count:number, verified:boolean }`
  - `service.order` (number, used to sort the 4 cards)
  - `service.ctaHeading`, `service.ctaText`
  - `service.projectsHeading`, `service.projectsText`
- Singletons: `siteSettings`, `homePage`, `projectsPage` and `contactPage` use fixed `_id`s equal to their type name.

- [ ] **Step 1: Write failing tests.**
  - `isReservedSlug('projects') === true`
  - `isReservedSlug('willow-creek-retreat') === false`
  - `isReservedSlug('API') === true` (case-insensitive)
  - `imageWithAlt` alt validation rejects `''` and accepts `'Cedar privacy fence'`
- [ ] **Step 2:** Run `npm -w apps/studio test`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement `lib/validation.ts` and all schema files. `imageWithAlt` has `hotspot: true` and a required `alt` field. Projects use `reservedSlugValidator` on their slug.
- [ ] **Step 4:** Run `npm -w apps/studio test`. Expected: PASS. Run `npx sanity schema validate`. Expected: no errors.
- [ ] **Step 5: Commit** `feat(studio): content model and slug/alt validation`

---

### Task 3: Studio structure, typegen and deploy

**Files:**
- Create: `apps/studio/structure.ts`, `apps/web/src/lib/queries.ts`, `apps/web/src/sanity.types.ts` (generated)
- Modify: `apps/studio/sanity.config.ts`

**Interfaces:**
- Produces GROQ queries in `queries.ts`. Each one is a `defineQuery` export:
  - `SETTINGS_QUERY`, `HOME_QUERY`
  - `SERVICES_QUERY` (sorted by `order`), `SERVICE_BY_SLUG_QUERY`
  - `PROJECTS_QUERY`, `PROJECT_BY_SLUG_QUERY`
  - `PROJECTS_PAGE_QUERY`, `CONTACT_PAGE_QUERY`
  - `PAGE_BY_SLUG_QUERY`
  - `ALL_ROOT_SLUGS_QUERY` (projects and pages: `{_type, slug}`)
- Produces the generated result types (`HOME_QUERYResult` etc.) in `sanity.types.ts`.

- [ ] **Step 1:** Write the structure. Singletons are listed first as single editors: Settings, Home, Projects page, Contact page. Then the lists: Services, Projects, Categories, Testimonials, FAQs, Pages. Singletons hide "create new" and "delete".
- [ ] **Step 2:** Write the queries. Project references resolve to `{title, slug, category->{title,slug}, location, duration, heroImage}`.
- [ ] **Step 3:** Add `typegen` to `sanity.cli.ts`, with paths `../web/src/**/*.{ts,astro}` and generates `../web/src/sanity.types.ts`. Run `npm run typegen`. Expected: the file is generated with no errors.
- [ ] **Step 4:** Run `npx sanity deploy` (hostname `bakken`; if that's taken, use `bakken-landscape`). Expected: the Studio URL loads, and the user logs in.
- [ ] **Step 5: Commit** `feat(studio): desk structure, GROQ queries and generated types`

---

### Task 4: Web foundation (tokens, fonts, layout, SEO)

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/base.css`, `src/fonts/*`, `src/lib/sanity.ts`, `src/lib/image.ts`, `src/lib/seo.ts`, `src/layouts/BaseLayout.astro`
- Test: `tests/unit/seo.test.ts`, `tests/unit/image.test.ts`

**Interfaces:**
- Produces:
  - `sanityFetch<T>(query: string, params?: Record<string, unknown>): Promise<T>`. It uses `useCdn: false` at build time and the read token when the dataset is private.
  - `urlFor(source)` and `buildSrcSet(source, widths = [480, 768, 1024, 1440, 1920]): string`. Images request `auto('format')`.
  - `resolveSeo(input: { seo?: Seo; title?: string; path: string }, settings: Settings): ResolvedSeo`, where `ResolvedSeo = { title, description, canonical, ogImage, noindex }`.
  - `BaseLayout` props: `{ seo: ResolvedSeo; jsonLd?: object[] }`. It renders the head tags, the font preloads, the skip link, `<Header/>`, the slot, `<Footer/>`, and the JSON-LD `<script>`s.

- [ ] **Step 1: Write failing tests.**
  - Missing title → `title === settings.defaultSeo.title`.
  - Page title "Weekly Maintenance" → `title === 'Weekly Maintenance | Bakken Landscape'`.
  - `canonical === 'https://example.com/services/weekly-maintenance/'` for path `/services/weekly-maintenance/` (always a trailing slash, no query).
  - `seo.noindex` → `noindex === true`.
  - `buildSrcSet` returns 5 entries ending `1920w`.
- [ ] **Step 2:** Run `npm -w apps/web test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Subset the fonts with `glyphhanger` or `pyftsubset` to Latin. Preload only the Google Sans Flex Medium and Inter Regular WOFF2.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): tokens, fonts, base layout and SEO resolver`

---

### Task 5: JSON-LD builders

**Files:**
- Create: `src/lib/jsonld.ts`
- Test: `tests/unit/jsonld.test.ts`

**Interfaces:**
- Produces:
  - `localBusinessLd(settings): object` (`@type: 'LandscapingBusiness'`, `areaServed` towns, telephone, url; includes `aggregateRating` only if `settings.rating.verified`)
  - `serviceLd(service, settings)`
  - `faqLd(faqs: {question, answerText}[]): object | null` (null when empty)
  - `breadcrumbLd(items: {name, path}[], siteUrl)`
  - `projectLd(project, settings)` (`@type: 'CreativeWork'`)
  - `reviewsLd(testimonials, settings)` (only `verified` ones; null when none)

- [ ] **Step 1: Write failing tests.**
  - `localBusinessLd` with `rating.verified=false` → there's no `aggregateRating` key.
  - With `verified=true, value 4.9, count 480` → `aggregateRating.ratingValue === 4.9`.
  - `faqLd([])` → `null`.
  - `reviewsLd` with one verified and one unverified testimonial → exactly 1 review.
  - `breadcrumbLd` positions are 1-based and the URLs end with `/`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement. Convert Portable Text to plain text with `@portabletext/toolkit` `toPlainText`.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): JSON-LD builders with verified-only ratings`

---

### Task 6: Shared section components and interactive elements

**Files:**
- Create in `src/components/`:
  - `Section.astro`, `TrustBar.astro`, `Header.astro`, `Footer.astro`, `StickyQuoteCta.astro`
  - `ServicesGrid.astro`, `HowItWorks.astro`, `Testimonials.astro`, `BadgeStrip.astro`, `ServiceArea.astro`
  - `Faq.astro`, `CtaBlock.astro`, `BeforeAfter.astro`, `ProjectCard.astro`, `Stats.astro`, `IncludedList.astro`
  - `PortableText.astro`, `Img.astro`
- Create in `src/elements/`: `before-after.ts`, `mobile-nav.ts`
- Test: `tests/e2e/components.spec.ts` against a `/_dev/kitchen-sink/` page. That page is excluded from the build when `import.meta.env.PROD`.

**Interfaces:**
- `Section` props: `{ when: unknown; id?: string; tone?: 'light'|'cream'|'dark' }`. It renders nothing when `when` is falsy or an empty array. Every optional section wraps itself in `Section`.
- `Img` props: `{ image: ImageWithAlt; sizes: string; priority?: boolean }`. It emits width, height, `srcset`, and `loading="lazy"` unless `priority`.
- `<before-after>` custom element: an `<input type="range">` (0–100, starting at 50) with `aria-label="Before and after comparison"`. It drives a CSS variable `--pos`, and the arrow keys move it by 5.
- `<mobile-nav>`: a button with `aria-expanded` that toggles the menu. Esc closes it and focus returns to the button.
- Produces `ROUTES: string[]` in `tests/e2e/routes.ts`. Tasks 7–10 each add their page's paths, so the responsive, accessibility and visual suite covers every page as it's built. A page task isn't done until `responsive.spec.ts` passes for its routes.
- Each component matches its Figma frame on "Design 13/10/2026". Pull spacing and type sizes with figma-bridge `get_design_context` or `get_screenshot` per section node.

- [ ] **Step 1: Write failing Playwright tests.**
  - The before/after range is set to 80 after ArrowRight×6 from 50.
  - The mobile nav at a 360×800 viewport: the menu is hidden, the button click shows it, and Esc hides it.
  - `document.documentElement.scrollWidth <= 360` at 360px.
  - `Section` with `when=[]` renders no `<section>`.
  - `responsive.spec.ts`: for each route in `ROUTES` (exported list, extended by Tasks 7–10) × viewports `[320, 360, 390, 768, 1024, 1280, 1440, 1920]` plus 844×390:
    - no horizontal scroll
    - every `a, button, input, select, textarea` bounding box is ≥ 44px tall under 768px
    - `@axe-core/playwright` reports 0 serious or critical violations
    - `toHaveScreenshot()` at 360, 768 and 1440
  - With reduced motion emulated, the trust-bar marquee has `animation-name: none`.
- [ ] **Step 2:** Run `npm -w apps/web run test:e2e`. Expected: FAIL.
- [ ] **Step 3:** Implement the components and elements. Screenshot each Figma section node at scale 1 and compare visually at 1440px.
- [ ] **Step 4:** Run the e2e tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): shared sections, before/after and mobile nav`

---

### Task 7: Homepage

**Files:**
- Create: `src/pages/index.astro`
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `HOME_QUERY`, `SETTINGS_QUERY`, `SERVICES_QUERY`, the Task 6 components, and `localBusinessLd`, `faqLd` and `reviewsLd` from Task 5.

- [ ] **Step 1: Write failing tests** against the built preview with the development dataset seeded (Task 13 seed, or a minimal fixture doc).
  - Exactly one `h1`, and its text equals the `homePage.hero.headline` value.
  - The 4 service cards link to `/services/{slug}/`.
  - JSON-LD includes `LandscapingBusiness`.
  - The FAQ section is absent when `homePage.faqs` is empty.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the sections in the Figma order:
  1. trust bar
  2. hero
  3. services
  4. property types
  5. how it works
  6. why Bakken
  7. our work (before/after)
  8. client stories
  9. badges
  10. service area
  11. FAQ
  12. contact (the quote form placeholder from Task 11)
  13. footer
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): homepage`

---

### Task 8: Service template

**Files:**
- Create: `src/pages/services/[slug].astro`
- Test: `tests/e2e/service.spec.ts`

- [ ] **Step 1: Write failing tests.**
  - `/services/weekly-maintenance/` has an `h1` of "Weekly Maintenance".
  - The breadcrumb JSON-LD has 3 items (Home › Services › Weekly Maintenance).
  - The `Service` JSON-LD is present.
  - The CTA heading equals that service's `ctaHeading`.
  - "Explore our services" lists the other 3 services and not the current one.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `getStaticPaths` from `SERVICES_QUERY`. The sections follow the Figma "Service details/*" order: hero, what's included, how it works, client stories, FAQ, explore services, service area, other projects, CTA. `/services/` itself 301s to `/#services` (Task 12).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): service detail template`

---

### Task 9: Projects collection and case-study pages

**Files:**
- Create: `src/pages/projects/index.astro`, `src/pages/[slug].astro`, `src/elements/project-filter.ts`
- Test: `tests/e2e/projects.spec.ts`, `tests/unit/root-slugs.test.ts`

**Interfaces:**
- Produces `assertNoRootCollisions(slugs: {_type: string; slug: string}[]): void`, which throws `Error('Root slug collision: <slug>')` on a reserved slug or a duplicate. It is called inside `[slug].astro` `getStaticPaths`.
- `[slug].astro` renders `project` or `page` depending on `_type`.
- `<project-filter>`: tab buttons with `aria-pressed`. It reads `?category=` on load to preselect a tab. Without JS, all projects show.

- [ ] **Step 1: Write failing tests.**
  - `assertNoRootCollisions([{_type:'project',slug:'projects'}])` throws.
  - Duplicate slugs throw.
  - `/projects/?category=hardscapes` shows only Hardscapes cards and the "Hardscapes" tab has `aria-pressed="true"`.
  - The canonical of `/projects/?category=x` is `/projects/`.
  - `/cultus-lake-patio-fire-pit/` has an `h1`, a before/after slider when images exist, and `CreativeWork` JSON-LD.
  - A project with no gallery renders without an "Explore the space" heading.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. The case-study sections follow the Figma order: hero, brief, finished space, our work, scope, phases, numbers, client story, more projects, CTA. "More projects" shows 3 other projects, from the same category first.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): projects collection, filter and case studies`

---

### Task 10: Contact, legal pages, 404

**Files:**
- Create: `src/pages/contact-us.astro`, `src/pages/404.astro`. Privacy and terms are served by `[slug].astro` as `page` docs.
- Test: `tests/e2e/contact.spec.ts`

- [ ] **Step 1: Write failing tests.**
  - `/contact-us/` has the quote form and the "How it works" 3 steps.
  - `/privacy/` returns 200 with an `h1`.
  - `/does-not-exist/` serves a 404 page with links to home, services and contact.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): contact, legal and 404 pages`

---

### Task 11: Quote form and `/api/quote`

**Files:**
- Create: `src/components/QuoteForm.astro`, `src/elements/quote-form.ts`, `src/lib/hubspot.ts`, `src/pages/api/quote.ts`
- Test: `tests/unit/hubspot.test.ts`, `tests/unit/quote-api.test.ts`, `tests/e2e/quote-form.spec.ts`

**Interfaces:**
- Form fields from Figma:
  - `fullName` (required)
  - `phone` (required, `type=tel`)
  - `email` (required, `type=email`)
  - `service` (select: the 4 service titles plus "Not sure yet")
  - `message` (textarea, placeholder "Property size, goals, timing...")
  - hidden `website` (honeypot)
  - `cf-turnstile-response`
  - hidden `pageUri`, `pageName`
- `toHubSpotPayload(input: QuoteInput, ctx: {pageUri, pageName, hutk?}): HubSpotPayload`. It splits `fullName` at the first space into `firstname`/`lastname`, and maps `phone`, `email`, `service_of_interest` and `message`. HubSpot property names come from env-overridable constants in `hubspot.ts`.
- `POST /api/quote` (`export const prerender = false`) accepts JSON or `application/x-www-form-urlencoded`.
  - JSON (JS path) responses:
    - `200 {ok:true}`
    - `400 {ok:false, error:'validation', fields:[...]}`
    - `403 {ok:false, error:'captcha'}`
    - `502 {ok:false, error:'upstream'}`
  - Form POST (no-JS path): `303` redirect to `/contact-us/?sent=1` or `?error=1`.
  - Filled honeypot: returns `200 {ok:true}` and drops the submission silently.
  - HubSpot fetch timeout: 8s.

- [ ] **Step 1: Write failing unit tests** (mock `fetch`).
  - `toHubSpotPayload({fullName:'Sam Lee', …})` → `firstname 'Sam'`, `lastname 'Lee'`. A single word gives `lastname ''`.
  - Turnstile verify returns `success:false` → 403, and HubSpot isn't called.
  - HubSpot returns 500 → 502.
  - HubSpot times out → 502.
  - Filled honeypot → 200, and HubSpot isn't called.
  - Invalid email → 400 with `fields` including `'email'`.
  - Form-encoded success → 303 to `/contact-us/?sent=1`.
- [ ] **Step 2: Write failing e2e tests** (route-mock `/api/quote`).
  - The submit button is disabled while the request is pending, and a double click sends one request.
  - A 502 shows the message "Something went wrong sending your request. Please call us at {phone} or try again." with the phone number from settings.
  - A 200 replaces the form with the success message.
- [ ] **Step 3:** Run all of these. Expected: FAIL.
- [ ] **Step 4:** Implement. Turnstile loads with `IntersectionObserver` when the form nears the viewport. Use Cloudflare's test keys in tests. Read the `hubspotutk` cookie if present.
- [ ] **Step 5:** Run. Expected: PASS.
- [ ] **Step 6: Commit** `feat(web): quote form with Turnstile and HubSpot proxy`

---

### Task 12: Redirects, sitemap, robots

**Files:**
- Create: `apps/web/vercel.json`, `src/pages/robots.txt.ts`
- Test: `tests/unit/redirects.test.ts` (reads `vercel.json`), plus a post-deploy `scripts/check-redirects.ts`

**Interfaces:**
- Redirects in `vercel.json` (`permanent: true` unless noted):
  - `/our-work/` → `/projects/`
  - `/category/:slug/` → `/projects/?category=:slug`
  - `/services/` → `/#services`
  - `/feed/` and `/:path*/feed/` → `/`
  - `/wp-admin/:path*`, `/wp-login.php` and `/xmlrpc.php` → 410 (via a `headers`/`rewrites` to `/410/`, which `noindex`es)
  - `/?p=:id` query redirects to each project, built from the WP ID-to-slug list exported by Task 13
- `robots.txt` allows all and points to `Sitemap: {site}/sitemap-index.xml`. On Vercel preview deployments (`VERCEL_ENV !== 'production'`) it returns `Disallow: /`.

- [ ] **Step 1: Write failing tests.** Assert each of the above sources exists with its expected destination and status. Assert the sitemap excludes `/404/` and `/api/`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. `check-redirects.ts <baseUrl>` requests every legacy URL from `scripts/migrate/seed-data/legacy-urls.json` and prints any that don't return 200, 301 or 410.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): redirects, robots and sitemap rules`

---

### Task 13: WordPress skeleton import and Figma seed

**Files:**
- Create: `scripts/migrate/transform.ts`, `import-wp.ts`, `seed-figma.ts`, `seed-data/*.json` (copy extracted from the Figma "Design 13/10/2026" frames; no customer PII, testimonial names left blank for editors), `seed-data/legacy-urls.json`
- Test: `scripts/migrate/tests/transform.test.ts`

**Interfaces:**
- `wpPostToProject(post: WpPost, mediaMap: Map<number, string>): SanityProjectDoc`, which gives `_id: 'project-' + slug`
- `wpServiceToService(svc: WpService, …): SanityServiceDoc` with `_id: 'service-' + slug`
- `wpCategoryToCategory(cat): SanityCategoryDoc` with `_id: 'category-' + slug`. It skips `uncategorized`.
- The scripts take `--dataset` and `--dry-run`. They write with `createOrReplace` on deterministic ids, so they're idempotent. Images are uploaded once, cached by their WP media ID in `.cache/media-map.json`.
- Seeds are written as **drafts** (`drafts.` prefix) for testimonials, stats and the rating. Everything else is published.

- [ ] **Step 1: Write failing tests.**
  - `wpPostToProject` keeps the slug exactly as it is.
  - It maps the category reference.
  - It puts the raw HTML in `legacyBody`.
  - The `uncategorized` category produces no reference.
  - Running the transform twice on the same input gives deep-equal output.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Read `https://bakken-29225.roald-dfw.servebolt.cloud/wp-json/wp/v2/{posts,service,categories,media}`. Write `legacy-urls.json` from the WP sitemaps.
- [ ] **Step 4:** Run the tests (expected PASS). Then run `--dataset development --dry-run`. Expected: it prints 4 services, 7 projects and 6 categories. Then run it for real against `development`.
- [ ] **Step 5: Commit** `feat(migrate): idempotent WP skeleton import and Figma seed`

---

### Task 14: Deploy, rebuild webhook, CI quality gates

**Files:**
- Create: `apps/web/lighthouserc.json`
- Modify: `.github/workflows/ci.yml`

**Interfaces:**
- Lighthouse CI assertions on `/`, `/services/weekly-maintenance/`, `/projects/`, `/cultus-lake-patio-fire-pit/` and `/contact-us/`, with mobile preset:
  - `categories:*` ≥ 0.95
  - `largest-contentful-paint` ≤ 2000
  - `cumulative-layout-shift` ≤ 0.05
  - `total-byte-weight` warn above 500KB
- `linkinator` over the built `dist/` with no broken internal links.

- [ ] **Step 1:** Connect the repo to Vercel with root `apps/web`. Set the env vars for Preview (dataset `development`) and Production (dataset `production`).
- [ ] **Step 2:** Create a Vercel deploy hook. Add a Sanity webhook for production-dataset publish/unpublish/delete events that calls the hook.
- [ ] **Step 3:** Add the CI steps: `lhci autorun` against `astro preview`, `linkinator dist --recurse`, and the Playwright e2e suite. The e2e suite also re-runs the 360px no-horizontal-scroll check on every route.
- [ ] **Step 4: Verify.** Open a PR and check CI is green. Publish an edit in Studio and check the production site reflects it within about 2 minutes.
- [ ] **Step 5: Commit** `ci: lighthouse budgets, link check, e2e and deploy hook`

---

### Task 15: Launch

**Files:**
- Create: `docs/launch-checklist.md`

- [ ] **Step 1: Launch gates.** All of these must be true:
  - A designer has signed off the mobile layouts.
  - Editors have reviewed every draft (testimonials, stats, rating) and published or removed it.
  - Real HubSpot portal/form IDs are set, and a test submission shows up in HubSpot.
  - The production dataset is populated: re-run Task 13 with `--dataset production`, then the editor review.
- [ ] **Step 2: Cut-over.**
  - Crawl the old site and save its URL list.
  - Point the DNS at Vercel.
  - Run `check-redirects.ts https://{domain}`. Expected: zero failures.
  - Submit `sitemap-index.xml` in Search Console.
  - Request indexing for the home page and the 4 services.
- [ ] **Step 3: Rollback window.** Keep the WP host read-only for 30 days. Watch Search Console coverage and 404s weekly.
- [ ] **Step 4: Commit** `docs: launch checklist`
