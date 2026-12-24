# Sanity edits: Phase 1 (Fix List items 1-12)

Current values were read from the live **production** dataset on 2026-12-22 (read-only). Edit the dataset you
are fixing in Studio. `TODO` marks text that is not in the PDFs and needs client sign-off; `PDF` marks wording
taken from "Bakken Landscape — Homepage Sample".

Document IDs are the Sanity `_id`. Customer names are deliberately left out; testimonials are given by ID.

## Order of work

Do the steps in this order so nothing is left pointing at a deleted document:

1. **A.** Repoint or clear the featured project (homePage, projectsPage).
2. **B.** Remove the four projects from service `relatedProjects`.
3. **C.** Re-category the one remaining project that uses a category being deleted.
4. **D.** Create the two new FAQs, then swap them into the FAQ lists, then delete the two old FAQs.
5. **E.** Copy edits (items 6-12).
6. **F.** Delete the four projects (items 1-4).
7. **G.** Delete the four categories (item 5).

Studio blocks deleting a document that is still referenced, so A-C must come first.

---

## A. Featured project (item 4)

Recommendation: **clear both fields.** None of the three remaining projects has a before or after image, and the
slider only renders when it has both (`BeforeAfter.astro` hides the whole section otherwise). Repointing to one of
them would show nothing and just hide the section. When Bakken supplies before/after pairs (the PDF says
"[Replace with Bakken before/after pairs when available]"), set the field to the project that has them.

| Doc | Field | Current | New |
|---|---|---|---|
| `homePage` | `ourWorkProject` | ref -> `project-willow-creek-retreat` | **unset (clear)** |
| `projectsPage` | `featuredProject` | ref -> `project-willow-creek-retreat` | **unset (clear)** |
| `projectsPage` | `featuredHeading` | "Featured project: Willow Creek backyard retreat." | **unset (clear)**. It names a deleted project. |

## B. Related projects on services (items 1-4)

| Doc | Field (array item `_key`) | Current | New |
|---|---|---|---|
| `service-seasonal-cleanups` | `relatedProjects` `project-willow-creek-retreat` | ref | **remove** |
| `service-seasonal-cleanups` | `relatedProjects` `project-cultus-lake-patio-fire-pit` | ref | **remove** |
| `service-seasonal-cleanups` | `relatedProjects` `project-rosedale-acreage-perimeter-fence` | ref | **remove** |
| `service-service-work` | `relatedProjects` `project-cultus-lake-patio-fire-pit` | ref | **remove** |
| `service-service-work` | `relatedProjects` `project-rosedale-acreage-perimeter-fence` | ref | **remove** |
| `service-service-work` | `relatedProjects` `project-yarrow-community-field-renewal` | ref | **remove** |
| `service-weekly-maintenance` | `relatedProjects` `project-yarrow-community-field-renewal` | ref | **remove** |

Result: `service-seasonal-cleanups` and `service-service-work` end up with **no related projects**. The code hides
that section when empty. Optional: add `project-sardis-strata-grounds-program` to either (Phase 2 still has to
review that project's client claims, item 18). `service-snow-ice-control` needs no change.

## C. Category on the remaining project (item 5)

| Doc | Field | Current | New |
|---|---|---|---|
| `project-fraser-valley-commercial-grounds` | `category` | ref -> `category-facility-mgmt` | ref -> `category-maintenance` |
| `project-fraser-valley-commercial-grounds` | `heroBadges[1]` | "Facility Mgmt" | "Maintenance" |

After this the filter shows two tabs: Maintenance and Snow Removal (`category-snow-removal` stays).
`ProjectFilter.astro` builds its tabs from the categories of the projects that remain, so no code change is needed.

## D. FAQs (item 10)

**D1. Create two new `faq` documents.** The facts come from the PDF (set visit day, same crew, visit note or photo,
the service list, "Weekly mowing, edging, and trimming through the growing season", bed maintenance "every 2-4
weeks"). The PDF itself says the standards are drafts for Bakken to confirm, so keep the TODO until they do.

`faq-visit-schedule`
- `question`: `How often will you visit my property?`
- `answer` (one paragraph): `Visits follow a set schedule that we agree with you during the site walk, with the same crew on the same day. Lawn care runs weekly through the growing season, and garden and bed maintenance every 2–4 weeks. You'll get a visit note or photo after every service.`
- TODO(client): confirm visit frequencies and the visit note/photo promise (PDF marks them "drafts for Bakken to confirm").

`faq-whats-included`
- `question`: `What's included in a maintenance plan?`
- `answer` (one paragraph): `Your plan is built from our maintenance services: lawn care, garden and bed maintenance, seasonal cleanups, pruning and hedge trimming, fertilization and weed control, and snow and ice control. We confirm the exact scope with you at the site walk.`
- TODO(client): the PDF has "[Confirm if offered]" beside Snow & ice control. The Fix List says Bakken sells snow service, so it is included here. Remove "and snow and ice control" if Bakken says otherwise.

**D2. Swap them into every list that uses the old FAQs.** In each list, replace the reference, then add the new one
in the same position.

| Doc | Field | Replace | With |
|---|---|---|---|
| `homePage` | `faqs` | `faq-25426cd6` (warranties) | `faq-visit-schedule` |
| `homePage` | `faqs` | `faq-d498f668` (timeline) | `faq-whats-included` |
| `projectsPage` | `faqs` | `faq-25426cd6` | `faq-visit-schedule` |
| `projectsPage` | `faqs` | `faq-d498f668` | `faq-whats-included` |
| `contactPage` | `faqs` | `faq-25426cd6` | `faq-visit-schedule` |
| `contactPage` | `faqs` | `faq-d498f668` | `faq-whats-included` |
| `service-seasonal-cleanups`, `service-service-work`, `service-snow-ice-control`, `service-weekly-maintenance` | `faqs` | `faq-25426cd6` | `faq-visit-schedule` |

The service pages do not use `faq-d498f668`, so they get only one new FAQ each. Add `faq-whats-included` too if
you want parity.

**D3. Delete `faq-25426cd6` and `faq-d498f668`** once nothing references them.

Current text of the two old FAQs:
- `faq-25426cd6` "Do you offer warranties?" -> "Installations carry a workmanship warranty; details come with your quote."
- `faq-d498f668` "What's the typical project timeline?" -> "Most projects run two to six weeks depending on scope and weather."

Not in the Fix List but related, for you to decide: `faq-18d9a452` "Do you offer free quotes for repairs and
installs?" (now "...for extra work?", see section H) is used on `service-service-work`. The `faqBadges` "Warranty-backed" on all four services is a claim
(Phase 2).

## E. Copy edits

### Item 6: Service Work (`service-service-work`)

| Field | Current | New |
|---|---|---|
| `includedItems` `_key=i1` | "Fence repairs" | **remove item** |
| `includedItems` `_key=i2` | "Paver and hardscape repairs" | **remove item** |
| `includedItems` `_key=i5` | "Hardscape installation" | **remove item** |
| `includedItems` `_key=i6` | "Fence installation" | **remove item** |
| `includedHeading` | "Repairs and installs, done right." | TODO(client): no wording in the PDFs. Suggested: `What's included.` |
| `heroText` | "Fix what's worn and build what's missing with irrigation repair, fence and hardscape repairs, tree work, planting, and new hardscape and fence installation." | `Fix what's worn with irrigation repair, tree work and planting.` (this is the old sentence with the fence and hardscape parts deleted). TODO(client): "build what's missing" dropped because it describes new builds. |

What is left on this page after the four removals: Irrigation repair (i0), Tree work (i3), Planting (i4). All three
are **on hold**, so they stay. Per your note, the page is not deleted or renamed.

Still left on this page and **not** in items 1-12: `ctaText` and `projectsHeading` "Explore our repair and install
projects". The other "install" wording (`eyebrow`, `stepsHeading`, `stepsText`, step `s2` text, `ctaHeading` and the
free-quotes FAQ) is covered by section H.
Image alt text on removed items goes away with the items.

### Item 7: Weekly Maintenance (`service-weekly-maintenance`)

| Field | Current | New |
|---|---|---|
| `includedItems` `_key=i12` | "Fence upkeep" (image alt: "Hand staining a wooden fence with a brush") | **remove item** |
| `heroText` | "...leaf clearing, irrigation checks, and upkeep of sports fields, patios, and fences." | "...leaf clearing, irrigation checks, and upkeep of sports fields and patios." (only ", and fences" removed) |

Left alone because they are on hold: Irrigation checks (i9), Sports turf upkeep (i10), Hardscape upkeep (i11).
`includedItems[i2]` ("string trimming around fences, trees and tight spots") describes trimming near fences, not a
fence service, so I left it.

### Item 8: homepage who-we-serve (`homePage`)

| Field | Current | New |
|---|---|---|
| `audiencesText` | "From routine maintenance to full builds, all in one place." | `One maintenance company for three kinds of property, each with its own plan and point of contact.` (PDF) |

### Item 9: slider and featured service labels

| Doc | Field | Current | New |
|---|---|---|---|
| `homePage` | `ourWorkServices` | ["Hardscapes", "Fencing"] plus a third entry "Maintenance" | `["Maintenance"]` |
| `projectsPage` | `featuredServices` | ["Hardscapes", "Fencing"] plus a third entry "Maintenance" | `["Maintenance"]` |

These only display when a featured project is set (see A), but fix them now so they are right when it is.
`beforeAfterServices` on the deleted projects goes with the deletions; the three remaining projects have none.

### Item 11: "Design-build-maintain" and "Ready to transform your outdoor space?"

| Doc | Field | Current | New |
|---|---|---|---|
| `projectsPage` | `ctaHeading` | "Ready to transform your outdoor space?" | `Ready for reliable property maintenance?` (PDF) |
| `project-sardis-strata-grounds-program` | `ctaHeading` | same | same new text |
| `project-downtown-chilliwack-retail-plaza` | `ctaHeading` | same | same new text |
| `project-fraser-valley-commercial-grounds` | `ctaHeading` | same | same new text |
| the same three projects | `moreText` | "See how the same design-build-maintain approach plays out on other properties." | TODO(client): no PDF wording. Suggested: `See more of our maintenance work.` |

Not changed here (Phase 4, item 37): the `ctaText` on these four ("...follow up within 24 hours with next steps, a
walkthrough, and an on-site estimate"). The PDF's matching line is "Tell us about your property and we'll send a
maintenance quote within one business day." Note that "an on-site estimate" and "a walkthrough" also read like
build-quote language; worth reviewing when item 37 is done.

### Item 12: review tags (`locationOrType` on testimonials)

| Doc | Field | Current | New |
|---|---|---|---|
| `testimonial-b6b58ab5` | `locationOrType` | "Landscape Design" | **clear** |
| `testimonial-home-1` | `locationOrType` | "Landscape Design" | **clear** |
| `testimonial-faabc6ea` | `locationOrType` | "Backyard Renovation" | **clear** |
| `testimonial-home-2` | `locationOrType` | "Backyard Renovation" | **clear** |

The PDF's tag style is e.g. "Homeowner, Sardis"; use a real one only if the client confirms the reviewer. These are
all on the Phase 2 list (item 16) for removal, so if you do Phase 2 first you can skip this step.

## F. Delete the four projects (items 1-4): last, after A-E

Do these only after A, B and C. Nothing else references them (checked: `homePage`, `projectsPage` and the three
services above were the only referrers).

- `project-cultus-lake-patio-fire-pit` (item 1)
- `project-rosedale-acreage-perimeter-fence` (item 2)
- `project-yarrow-community-field-renewal` (item 3)
- `project-willow-creek-retreat` (item 4; decision: delete)

Until they are deleted, the build prints four warnings like "Could not render /willow-creek-retreat from route
/[slug] as it conflicts with higher priority route". That is the new redirect for the old URL winning over the page,
which is the intended result, and the warnings stop once the documents are gone.

## G. Delete the four categories (item 5)

After C, nothing uses them. All are `projectCategory` documents.

- `category-hardscapes` ("Hardscapes"; was used only by the Cultus Lake project)
- `category-fencing` ("Fencing"; Rosedale project)
- `category-sports-turf` ("Sports Turf"; Yarrow project)
- `category-facility-mgmt` ("Facility Mgmt"; moved off in C)

Keep `category-maintenance` and `category-snow-removal`.

---

## Code changes that go with this (already in the repo)

- `apps/web/astro.config.mjs`: path redirects moved from `vercel.json`. Deleted project URLs and `/our-work/` go to `/projects/`; `/feed/` goes to `/`. `/services/ -> /#services` is dropped.
- Willow Creek special case removed from `index.astro`, `projects/index.astro` and `[slug].astro`. Willow Creek was also in the `ILLUSTRATIVE` list in `ProjectCard.astro` (Yarrow, now removed).
- `kitchen-sink.astro` and its data: slider services, CTA heading, build-style phases, warranty and timeline FAQs, one review tag and the "Facility Mgmt" category made maintenance-only.
- Not touched: `apps/web/tests/fixtures/*` (copies of old Sanity content) and the e2e specs that use them. Several e2e tests still expect `/cultus-lake-patio-fire-pit/`, `/willow-creek-retreat/` and the Hardscapes and Fencing tabs, so they will need updating once the fixtures are refreshed from Sanity.

## H. Service Work: remove the "install" wording (client request)

Bakken sells property maintenance and snow service only. Edit these in Studio (Publish after each). Irrigation
repair, tree work and planting stay as they are.

| Document | Field | Current | New |
|---|---|---|---|
| Service `service-service-work` | `eyebrow` | Repairs & Installs | Repairs & Upkeep |
| Service `service-service-work` | `stepsHeading` | From first request to a finished repair or install. | From first request to a finished job. |
| Service `service-service-work` | `stepsText` | Repairs and installs are quoted per job. Here’s how each one comes together. | Extra work is quoted per job. Here’s how each one comes together. |
| Service `service-service-work` | `steps` item `_key=s2` ("The Work"), `text` | Our crew completes the repair, planting or installation with the right tools and materials. | Our crew completes the repair or planting with the right tools and materials. |
| Service `service-service-work` | `ctaHeading` | Need a repair or a new install done right? | Need a repair or extra care for your property? |
| FAQ `faq-18d9a452` (used by Service Work) | `question` | Do you offer free quotes for repairs and installs? | Do you offer free quotes for extra work? |

Also check in Studio (not seen on the live page, so they may already be changed): `includedHeading`, `heroText`,
`projectsHeading` ("Explore our repair and install projects") and the FAQ answer "Installations carry a workmanship
warranty…" (`faq-25426cd6`, section D3). Also search the page's SEO title and description for "install".

## I. Careers page (`careersPage`)

New page at `/careers/`, built from the **Careers page** document in Studio. The footer "Careers" link points to it.

**Steps in Studio** (after the Studio is redeployed with the new schema):
1. Open **Careers page** in the left menu (it is a single document, like Contact page).
2. Fill in what you have. Every field is optional: empty fields use the standard text below.
3. Add open roles under **Open roles** only when there are real ones. With none, the page shows "No open roles right now."
4. **Publish**. The live site changes only after the next build and deploy.

**Placeholder copy used until the client replaces it** (no facts are stated in any of it):

| Where | Placeholder text | Field to replace it in |
|---|---|---|
| Hero eyebrow | Careers | `heroEyebrow` |
| Hero heading | Careers at Bakken Landscape | `heroHeading` |
| Hero text | Interested in working with us? See any open roles below, or send us your details. | `heroText` |
| "Why work with us" heading (only shown when the section has text or points) | Why work with us | `whyHeading` |
| "Why work with us" text and points | None. The section stays hidden until the client adds real text or points. | `whyText`, `whyPoints` |
| Open roles heading (shown when there are roles) | Open roles | fixed in code |
| No open roles: heading | No open roles right now. | `emptyHeading` |
| No open roles: text | Send us your details and we'll be in touch. | `emptyText` |
| No open roles: buttons | "Contact us" (links to /contact-us/) and the email from Settings, if one is set | fixed in code |
| Closing call to action: heading | Interested in working with us? | `ctaHeading` |
| Closing call to action: text | Send us your details and we'll reply within one business day. | `ctaText` |
| SEO | Page title "Careers", description taken from the hero text | `seo` |

Role cards: `title` is required; `type`, `location` and `summary` are optional. The Apply button uses `applyEmail` first
(opens an email), then `applyLink` (must start with http), and otherwise goes to the contact page.
