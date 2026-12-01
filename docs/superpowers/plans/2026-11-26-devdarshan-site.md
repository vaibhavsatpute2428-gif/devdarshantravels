# Dev Darshan Travels Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static, trilingual (en/hi/mr) cab-booking site for Dev Darshan Travels with one page per route, a fare estimator that ends in WhatsApp or a call, and an admin page the owner uses to edit rates and content.

**Architecture:** Astro generates static HTML from YAML and Markdown files in the repository. One pure fare module is used both at build time (prices in page text) and in the browser (estimator). Sveltia CMS at `/admin` edits the same files through GitHub; the host rebuilds on each commit.

**Tech Stack:** Astro 7 (static output), TypeScript, `yaml`, Vitest, `@astrojs/sitemap`, Fontsource (Anek Devanagari variable, Mukta), Sveltia CMS (loaded from CDN on `/admin` only). No client framework.

**Spec:** `docs/superpowers/specs/2026-11-26-devdarshan-revamp-design.md`. Approved look: the Design canvas "Dev Darshan Travels — website redesign" (highway-board estimator and route list, kilometre-stone mark, toran, each temple's greeting, brand line "तुमच्या यात्रेचे सारथी").

## Global Constraints

- No database, no server code, no client framework. Output is static files in `dist/`.
- Languages: `en` at `/`, `hi` at `/hi/`, `mr` at `/mr/`. Every page exists in all three. A missing translation falls back to English text, never to an empty string.
- Phone and WhatsApp: `+91 93099 74672`, read from `src/data/settings.yaml` everywhere; never hard-coded in a template.
- Seed fares must reproduce the live site: sedan ₹13/km, 7-seater ₹20/km, one ₹1,000 per-trip charge, minimum km per day 0, tolls and parking "at actuals".
- Round-trip km for the seven existing routes: Shirdi 361, Shani Shingnapur 332, Pandharpur 444, Trimbakeshwar 458, Kolhapur 460, Grishneshwar 531, Tuljapur 727.
- Palette: green `#0F6B47`, deep green `#0B4D33`, yellow `#F6C21A`, basalt `#1D2320`, mist `#E6EFE9`, ground `#F4F6F1`, saffron `#E4611A` (text use `#B8480C`).
- No invented reviews, ratings, years in business or addresses. Unknown business facts render nothing, or a clearly marked owner note in the admin page.
- No drawn deities. No photos until the owner uploads them.
- Text contrast at least 4.5:1; touch targets at least 44 px; visible keyboard focus; reduced motion respected.

## Review Focus

1. A route or package with no `km` (multi-temple yatras): shows "Fare on WhatsApp", never ₹1,000 or NaN. Test in Task 1 (`computeFare` returns `null` total) and Task 5 build check.
2. All charges switched off, or a vehicle switched off: totals drop to km × rate; inactive vehicles vanish from tables and the estimator. Test in Task 1.
3. A translation missing in `hi` or `mr`: English shows instead of a blank. Test in Task 2 (`pick`).
4. `km` or `amount` typed as a string in YAML ("361"): coerced to a number; non-numeric becomes a build error naming the file. Test in Task 2.
5. Estimator used with no date and with "another destination": WhatsApp message still complete and correctly URL-encoded. Test in Task 4 (`buildWhatsAppUrl`).

---

## File Structure

```
astro.config.mjs, package.json, tsconfig.json, netlify.toml, vitest.config.ts
public/admin/index.html, public/admin/config.yml, public/robots.txt, public/favicon.svg
src/lib/fare.ts            pure fare maths (shared by build and browser)
src/lib/whatsapp.ts        pure WhatsApp URL builder
src/lib/data.ts            reads YAML, validates, merges locale over English
src/lib/i18n.ts            locales, pick(), localized URL helper, UI strings
src/lib/seo.ts             titles, descriptions, JSON-LD builders
src/i18n/{en,hi,mr}.json   interface strings
src/data/settings.yaml     business details, announcement bar
src/data/fares.yaml        vehicles, charges, minimum km
src/data/faqs.yaml         general questions
src/data/reviews.yaml      real reviews (empty at launch)
src/content/routes/*.yaml  one file per route or package, keyed by locale
src/content/guides/*.md    guide posts (frontmatter: lang, draft, season)
src/styles/global.css      tokens and base styles
src/components/*.astro     Layout, Header, Footer, Toran, HeroScene, Estimator,
                           RouteBoard, StopsStrip, Milestone, FareTable, Faq,
                           StickyBar, LangSwitch, Logo
src/scripts/estimator.ts   browser behaviour for the estimator
src/pages/[...locale]/     index, [slug], routes, fares, guides/index,
                           guides/[slug], about, contact, terms
src/pages/404.astro
scripts/check-site.mjs     post-build checks on dist/
tests/*.test.ts
docs/HANDOVER.md, docs/SEO-ROUTINE.md
```

### Task 1: Project scaffold and fare engine

**Files:** Create `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/lib/fare.ts`, `tests/fare.test.ts`.

**Interfaces — Produces:**

```ts
type Basis = 'per_trip' | 'per_day' | 'per_km' | 'percent';
interface Vehicle { id: string; ratePerKm: number; active: boolean }
interface Charge { id: string; amount: number; basis: Basis; appliesTo: 'all' | string[]; show: 'included' | 'actuals'; active: boolean }
interface FareInput { km: number | null; days: number; vehicle: Vehicle; charges: Charge[]; minKmPerDay: number; fixedPrice?: number | null }
interface FareLine { id: string; amount: number }
interface FareResult { billableKm: number; base: number; lines: FareLine[]; actuals: string[]; total: number }
function computeFare(input: FareInput): FareResult | null   // null when km is null/0 and no fixedPrice
function formatInr(n: number): string                       // 5693 -> "₹5,693"
```

- [ ] Write `tests/fare.test.ts`: the 14 live fares (7 routes × 2 vehicles, e.g. 361 km sedan → 5693, 727 km 7-seater → 15540); `minKmPerDay: 300, days: 2, km: 361` bills 600 km; `per_day` × days; `per_km` × billable km; `percent` of base, rounded to a rupee; `appliesTo: ['seven']` skipped for sedan; inactive charge ignored; `show: 'actuals'` listed in `actuals` and not in total; `fixedPrice` replaces the calculation; `km: null` → `null`; `days < 1` treated as 1; `formatInr(10451) === '₹10,451'`.
- [ ] Run `npx vitest run` — fails (module missing).
- [ ] Implement `src/lib/fare.ts`.
- [ ] Run `npx vitest run` — passes. Commit.

### Task 2: Data files, loaders and language helpers

**Files:** Create `src/lib/data.ts`, `src/lib/i18n.ts`, `src/i18n/{en,hi,mr}.json`, `src/data/{settings,fares,faqs,reviews}.yaml`, `tests/data.test.ts`, `tests/i18n.test.ts`.

**Interfaces — Produces:**

```ts
type Locale = 'en' | 'hi' | 'mr';
const LOCALES: Locale[];
function pick<T>(byLocale: Record<string, T> | undefined, locale: Locale): T | undefined  // locale value, else en; '' counts as missing
function url(locale: Locale, path: string): string   // url('hi','/fares/') -> '/hi/fares/'
function t(locale: Locale, key: string): string      // UI string with English fallback
function getSettings(): Settings; function getFares(): { vehicles: Vehicle[]; charges: Charge[]; minKmPerDay: number }
function getRoutes(locale: Locale): RouteView[]       // sorted by `order`, English merged under locale
function getRoute(slug: string, locale: Locale): RouteView | undefined
function toNumber(value: unknown, where: string): number | null   // "361" -> 361; 'abc' -> throws Error naming `where`
```

Route file shape (`src/content/routes/pune-to-shirdi-cab.yaml`): top-level keys `en`, `hi`, `mr`. Shared fields live in `en`: `slug, kind ('temple'|'package'|'intercity'), order, km, days, confirm`. Text fields per locale: `name, temple, chant, title, description, intro, driveTime, roads[{name, note, stops[]}], tips[{title, text}], addons[{name, note}], faqs[{q, a}], stops[]` (packages).

- [ ] Tests: `pick({en:'a',hi:''},'hi') === 'a'`; `url('en','/fares/') === '/fares/'`; `url('mr','/') === '/mr/'`; `toNumber('361','x') === 361`; `toNumber('abc','routes/x.yaml km')` throws with that label; `getRoute('pune-to-shirdi-cab','mr').km === 361`; seed fares load with 2 active vehicles and 2 charges.
- [ ] Implement, run, commit.

### Task 3: Design system, layout and shared components

**Files:** `src/styles/global.css`, `src/components/{Layout,Header,Footer,Logo,Toran,HeroScene,LangSwitch,StickyBar,Milestone,StopsStrip,Faq}.astro`, `src/lib/seo.ts`, `public/favicon.svg`.

- [ ] `Layout.astro` props: `{ locale, title, description, path, jsonLd?: object[], noindex?: boolean }`. Emits `<html lang>`, canonical, three `hreflang` links plus `x-default`, Open Graph tags, `TaxiService`/`LocalBusiness` JSON-LD from settings, skip link, announcement bar when enabled.
- [ ] `seo.ts`: `localBusinessLd(settings)`, `faqLd(faqs)`, `breadcrumbLd(items)`, `articleLd(post)`.
- [ ] Fixed Call and WhatsApp bar on screens under 720 px (`StickyBar`), with bottom padding on `body` so it never covers content.
- [ ] Verify with `npm run build` after Task 4.

### Task 4: Home page and estimator

**Files:** `src/pages/[...locale]/index.astro`, `src/components/{Estimator,RouteBoard}.astro`, `src/scripts/estimator.ts`, `src/lib/whatsapp.ts`, `tests/whatsapp.test.ts`.

**Interfaces — Produces:**

```ts
function buildWhatsAppUrl(phone: string, lines: string[]): string
// buildWhatsAppUrl('919309974672', ['Trip: Pune to Shirdi', 'Date: not decided'])
//   === 'https://wa.me/919309974672?text=' + encodeURIComponent('Trip: Pune to Shirdi\nDate: not decided')
```

- [ ] Tests: the example above; empty lines dropped; `&`, `₹` and Devanagari survive a round trip through `decodeURIComponent`; phone with spaces or `+` normalised to digits.
- [ ] Estimator renders a working fare for the first route without JavaScript (server-rendered default), then `estimator.ts` enhances: destination chips, vehicle toggle, days stepper, date, "another destination" free text with optional km. Fare data is embedded once as JSON in the page.
- [ ] Home sections in order: hero with estimator, route board, fares explainer with worked example computed from data, yatra packages, booking steps, guides, reviews (only if any), FAQs, closing call to action.

### Task 5: Route, package, routes index and fares pages

**Files:** `src/pages/[...locale]/[slug].astro`, `routes.astro`, `fares.astro`, `src/components/FareTable.astro`.

- [ ] Route page: toran, greeting, H1, milestone (km ÷ 2 each way), facts, fare panel, fare table per active vehicle, roads as stop strips, tips, add-ons, FAQs with `FAQPage` JSON-LD, related routes, breadcrumb JSON-LD.
- [ ] Title pattern (en): `Pune to {name} cab — sedan {fare}, 7-seater {fare} | Dev Darshan Travels`, unless the file sets `title`.
- [ ] Package with no km: fare panel says "Fare on WhatsApp" and the button carries the package name and stops.
- [ ] `confirm: true` routes show nothing different to visitors; the admin page labels them "Owner to confirm distance".

### Task 6: Guides, about, contact, terms, 404

**Files:** `src/pages/[...locale]/guides/index.astro`, `guides/[slug].astro`, `about.astro`, `contact.astro`, `terms.astro`, `src/pages/404.astro`.

- [ ] Guides read `src/content/guides/*.md`; `draft: true` posts are never built. A guide appears only in its own language's list; the other languages link to the English list.
- [ ] About and contact render only the settings fields that are filled in.

### Task 7: Content in three languages

**Files:** `src/content/routes/*.yaml` (7 routes, 3 packages), `src/data/faqs.yaml`, `src/i18n/*.json`, `src/content/guides/*.md` (1 published guide, 12 dated drafts as the content calendar).

- [ ] Each route carries its own intro, two roads, three tips, three add-ons and three questions. No sentence is shared between two routes apart from fare wording.
- [ ] Facts that change (aarti times, pass rules) are never stated; the page points to the temple trust instead.

### Task 8: Admin page

**Files:** `public/admin/index.html`, `public/admin/config.yml`.

- [ ] Collections: Site settings, Fares (vehicles, charges, minimum km), Routes and packages (i18n, single file), General FAQs, Reviews, Guides. Field labels in plain language with hints.
- [ ] `backend` block has placeholders `OWNER/REPO` and the handover guide says what to put there.

### Task 9: Build checks, sitemap, robots

**Files:** `scripts/check-site.mjs`, `public/robots.txt`, `astro.config.mjs` (sitemap), `package.json` (`"build": "astro build && node scripts/check-site.mjs"`).

- [ ] The check fails the build when any page lacks a `<title>`, a meta description, a canonical or the three `hreflang` links; when an internal link points to a page that was not built; or when the text `NaN`, `undefined` or `₹0` appears in a page.
- [ ] Prove it: break one link, see the build fail, restore.

### Task 10: Handover

**Files:** `docs/HANDOVER.md`, `docs/SEO-ROUTINE.md`, `netlify.toml`, `README.md`.

- [ ] Plain-language steps: replace the repository, deploy (Cloudflare recommended, Netlify supported), log in to `/admin`, change a rate, add a charge, add a route, publish a guide, set up Google Business Profile and Search Console.
- [ ] SEO routine: weekly checklist, review-request message, monthly "what to write next" prompt.
- [ ] Final: `npx vitest run`, `npm run build`, look at the built pages at desktop and phone widths, zip the project without `node_modules` and `dist`.

## Later stage (not in this plan)

The remaining launch routes from the spec (ten more Maharashtra temples, three yatras outside the state, eight city-to-city routes, two more packages) and further guides. They need distances the owner confirms, and they are content only: no code changes.
