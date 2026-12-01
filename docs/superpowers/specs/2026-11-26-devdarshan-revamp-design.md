# Dev Darshan Travels — website revamp design

Date: 26 Nov 2026 · Status: awaiting approval · Site: https://devdarshan.vip

## 1. Intent and why

Dev Darshan Travels is a one-person cab service based in Pune / Pimpri-Chinchwad.
Its main business is taking people from Pune to religious places; it also does
ordinary city-to-city trips and yatras outside Maharashtra.

People find such a service by searching ("Pune to Shirdi cab", "Pune to
Pandharpur taxi fare"), comparing the fare, and then calling or messaging.
The current site is a single English page built with an AI tool. It cannot rank
for individual routes, shows fares that do not match its own stated rate, and
does not look or feel like a professional service.

The revamp exists to do three things:

1. Rank in Pune-area searches for each route.
2. Turn a visitor into a WhatsApp chat or a phone call in as few steps as possible.
3. Let the owner (not a developer) change rates and add content himself.

Ashish is building this for a friend who owns the business, and will hand the
code over. The friend will replace his current GitHub repository with it.

## 2. Goals, non-goals, anti-goals

**Goals**

- One page per route, each with its own fare, FAQs and search markup.
- English, Hindi and Marathi, each at its own address, with a visible switcher.
- An instant fare estimate that ends in a pre-filled WhatsApp message or a call.
- All rates, charges, routes, vehicles and posts editable from an admin page.
- A look and feel at the level of a professional web agency, mobile first.
- Fix the known errors (see section 8).

**Non-goals**

- Online payment, a booking database, customer accounts, live availability.
- A custom backend or server of any kind.

**Anti-goals** (would make it a failure even if it works)

- A rate change needs a developer or edits in more than one place.
- Dozens of near-identical route pages. Search engines treat those as low
  quality, so every route page must carry content specific to that route.
- Invented reviews, ratings or trust claims. Only real ones, added by the owner.
- Fares that the visitor cannot reconcile with the stated rates.

## 3. Constraints

- No database. Everything is files in the repository.
- One-person operation; the owner can log in on a laptop and can make basic
  file edits, but is not a programmer.
- Booking is by WhatsApp or phone on the same number: +91 93099 74672.
- Running cost should stay at zero.
- Code lives on GitHub. The site is currently served by Netlify.

## 4. Approaches considered

| | A. Generated static site + admin page | B. WordPress | C. Framer / Webflow |
|---|---|---|---|
| Database | None | Required | Hosted |
| Cost | Free hosting | Paid hosting | Monthly fee, more per language |
| Upkeep | Almost none | Updates, plugins, security | None, but locked in |
| Speed | Fastest | Slowest | Good |
| Design freedom | Full | Limited by theme | High |

Also considered and dropped: hand-written HTML as today. With about 33 routes
in 3 languages, one rate change would mean editing about 100 pages.

**Chosen: A** (picked by Ashish). It is the only option that meets "no
database, one person, easy rate changes" with full control of design and SEO.

## 5. How it is built (decided)

- **Astro** generates every page from templates and data files. Output is plain
  static HTML, CSS and a small amount of JavaScript for the fare estimator.
- **Content is data files** in the repository: YAML for settings, rates,
  charges, vehicles and routes; Markdown for blog posts and long descriptions.
- **Sveltia CMS** (open source) at `/admin` gives the owner forms to edit those
  files. Saving creates a commit on GitHub; the host rebuilds the site in about
  a minute. The same files can also be edited directly on GitHub.
- **Languages** live at `/` (English), `/hi/` and `/mr/`, linked to each other
  with `hreflang` tags so search engines index all three.

### Hosting (Claude's call — please check)

The build works on any static host. Recommendation: **move hosting from Netlify
to Cloudflare**, keeping the code on GitHub and the same domain.

Reason: Netlify accounts created after 4 Sep 2025 are on a credit plan. The
free plan has 300 credits a month and each publish costs 15, so about 20
publishes a month, and visitor traffic draws from the same credits. Every admin
save is a publish. Cloudflare's free tier allows 500 builds a month and does
not charge for serving static pages. If the Netlify account predates that date
it is on the older plan and can stay.

## 6. What the site contains

### Pages

| Page | Purpose |
|---|---|
| Home | Fare estimator at the top, popular routes, yatra packages, fleet, how booking works, reviews, FAQs, latest posts |
| Route page, e.g. `/pune-to-shirdi-cab/` | The page that ranks. Fare per vehicle with breakdown, distance, travel time, road route, best time to go, darshan notes, nearby places to add, route FAQs, related routes |
| All routes `/routes/` | Every destination, filterable by type |
| Package page, e.g. `/ashtavinayak-yatra-from-pune/` | Multi-temple circuits with a day-by-day plan and fare |
| Fares `/fares/` | The rate card and a plain explanation of every charge |
| Blog `/blog/` and posts | Yatra guides, festival dates, travel tips |
| About, Contact | Who runs it, service area, phone, WhatsApp, map, hours |
| Terms and cancellation | Short, owner-supplied |
| 404 | Links back to routes and WhatsApp |

On every page: a Call button and a WhatsApp button, fixed at the bottom of the
screen on phones; a language switcher; an optional announcement bar the owner
can switch on for offers or festival notices.

### Launch content (Claude's proposal — owner can add or remove)

- **Temples in Maharashtra (17):** Shirdi, Shani Shingnapur, Trimbakeshwar,
  Grishneshwar, Bhimashankar, Parli Vaijnath, Aundha Nagnath, Pandharpur,
  Kolhapur Mahalaxmi, Tuljapur, Akkalkot, Jejuri, Alandi and Dehu,
  Saptashrungi (Vani), Ganpatipule, Shegaon, Narsobawadi.
- **Packages (5):** Ashtavinayak; Shirdi + Shani Shingnapur; three Jyotirlingas
  (Bhimashankar, Trimbakeshwar, Grishneshwar); five Jyotirlingas of
  Maharashtra; Kolhapur, Tuljapur, Pandharpur and Akkalkot.
- **Outside Maharashtra (3):** Ujjain and Omkareshwar; Tirupati; Somnath and
  Dwarka.
- **City to city (8):** Pune to Mumbai, Mumbai Airport, Nashik, Kolhapur,
  Chhatrapati Sambhajinagar, Goa, Mahabaleshwar, Lonavala.

About 33 pages, each in three languages.

The seven existing routes keep the distances on the current site. Distances and
travel times for new routes are seeded from public road distances and marked
"confirm" in the admin page for the owner to check. Facts that change often,
such as darshan timings, are kept in an owner-editable field and shown with a
"check before you travel" note.

Hindi and Marathi text is written by Claude and should be proof-read by a
native speaker before launch.

## 7. Fares

### What other operators do

Outstation cabs in India are normally priced as a per-km rate by vehicle, often
with a minimum of 250–300 km billed per day, plus a driver allowance of roughly
₹300–500 per day or night. Tolls, parking and state entry tax are either
folded into an "all-inclusive" price or charged "at actuals". Visitors are
wary of extras that appear after booking, so stating clearly what is and is not
included is itself a selling point.

### The model

```
fare = billable km × vehicle rate per km  +  sum of charges
billable km = larger of (trip distance) and (minimum km per day × days)
```

The owner controls, from the admin page:

- **Vehicles:** name, seats, luggage, rate per km, photo, on/off. He can add
  more (for example Innova Crysta or a Tempo Traveller).
- **Charges:** any number of them, each with a name in three languages, an
  amount, and a basis: per trip, per day, per night, per km, or a percentage
  of the fare. Each can apply to all vehicles or selected ones, and can be
  switched on or off.
- **How each charge is shown:** "included in the price" (added into the total)
  or "extra, paid at actuals" (listed by name with no amount, for example
  tolls and parking).
- **Minimum km per day:** a number; 0 switches it off.
- **Per-route overrides:** a route can carry its own toll and parking estimate,
  or a fixed all-in price per vehicle that replaces the calculation.

What the visitor sees: **one combined price**, with a "What's included" line
that opens the breakdown, and a short list of anything charged at actuals.
Prices are worked out when the site is built, so they are in the page text for
search engines, and the estimator on the page uses the same numbers.

The estimator asks for destination, vehicle, number of days and date. It also
accepts "another destination" with a typed place and optional distance, so any
trip can be sent to WhatsApp. It then offers "Book on WhatsApp" with the trip
and estimate filled in, and "Call".

### Seed values (Claude's call — owner to confirm)

- Sedan ₹13/km, 7-seater ₹20/km, as today.
- One charge of ₹1,000 per trip, so today's prices do not change. The current
  site adds ₹1,000 to every fare without saying what it is. It is seeded as
  "Driver allowance" and the owner should rename or split it.
- Tolls and parking shown as "extra, at actuals".
- Minimum km per day set to 0 (off), as today.
- Round trips only, with a day count. One-way trips go to WhatsApp as an
  enquiry without an estimate.

## 8. Errors on the current site that this fixes

- The hero photo is Brihadisvara Temple in Tamil Nadu under a headline about
  Maharashtra.
- Every fare is ₹1,000 above what the stated per-km rate gives, unexplained.
- The Contact section offers only an Instagram link; there is no phone number.
- Ashtavinayak and multi-temple yatras are mentioned but cannot be selected.
- Seven cards in a three-column grid leave one card alone on the last row.
- English only, although the logo carries Devanagari.

## 9. Search visibility

- A keyword-led address, title and description per page, per language.
- Structured data: local business and taxi service on every page; FAQ and
  breadcrumb data on route pages; article data on posts.
- Sitemap, `hreflang` links, canonical addresses, social share images.
- Internal links between related routes, packages and posts.
- Fast pages: no framework JavaScript, optimised images, self-hosted fonts.
- The site says "Pune and Pimpri-Chinchwad" throughout, since both are searched.
- A Google Business Profile is outside the code but matters as much for local
  ranking. The site links to it and to its reviews, and the handover guide
  covers setting it up along with Google Search Console.

### Keeping it going (approved 26 Nov 2026)

SEO is recurring work, so the site is built to make the routine short.

- **Automatic on every publish:** sitemap, structured data, "last updated"
  dates and related-route links regenerate. A check blocks broken links,
  missing page descriptions and missing translations.
- **Owner routine from the admin page:** a twelve-month content calendar tied
  to the festival and yatra calendar, loaded as draft posts with outlines;
  post templates (festival guide, route guide, FAQ) with SEO fields and a
  checklist; a draft switch so unfinished posts stay offline; a ready WhatsApp
  message with the Google review link to send after each trip; a one-page
  weekly checklist in the handover guide.
- **Monthly "what to write next" loop:** the owner exports search queries from
  Google Search Console and pastes them into a supplied prompt, which suggests
  routes to add and pages to improve and drafts posts in three languages for
  him to edit.
- **Later add-on, not in this build:** a scheduled job that does the monthly
  loop automatically and files draft posts for approval. Deferred because it
  needs a paid AI key and adds moving parts; every post still needs the
  owner's own details and photos before publishing.

## 10. Look and feel

Decided by showing, not describing. The first thing built is the home page and
one route page for Ashish to approve before the rest is produced.

Starting direction: warm and devotional but restrained and premium; large
photography; the price always visible without scrolling on a phone; type that
looks equally good in Latin and Devanagari script; designed for a phone first,
since most of these searches happen on one.

## 11. Admin page — what the owner can edit

Site settings (phone, WhatsApp, address, hours, social links, Google profile
link, announcement bar, analytics ID) · Vehicles · Charges and fare rules ·
Routes · Packages · Reviews · FAQs · Blog posts · Photo gallery.

Reviews stay hidden until the owner adds real ones.

## 12. Handover

- The complete project as a zip, ready to replace the current repository.
- A plain-language guide: how to deploy, log in to the admin page, change a
  rate, add a charge, add a route, write a post, and set up the Google profile.
- Automated checks for the fare calculation, so a future change cannot quietly
  produce wrong prices.

## 13. Left to the builder

- Exact visual design, within section 10, subject to the mockup approval.
- File and folder layout, component breakdown, test tooling.
- How the admin login is wired (depends on the host chosen).
- Wording of all page content.

## 14. Needed from the owner

- The logo file and any photos he has rights to use. The current repository
  link is enough if it is public.
- Business facts for About and Contact: address or service area, hours, owner
  name if he wants it shown, vehicles actually in the fleet.
- Real customer reviews, if any.
