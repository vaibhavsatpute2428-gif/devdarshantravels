# Dev Darshan Travels website

The website for Dev Darshan Travels, a cab service in Pune and Pimpri-Chinchwad
for temple trips. It is a static site: there is no database and no server.

- **Owner's guide:** [docs/HANDOVER.md](docs/HANDOVER.md)
- **Keeping the site found on Google:** [docs/SEO-ROUTINE.md](docs/SEO-ROUTINE.md)
- **Why it is built this way:** [docs/superpowers/specs/2026-11-26-devdarshan-revamp-design.md](docs/superpowers/specs/2026-11-26-devdarshan-revamp-design.md)

## Where things are

| You want to change | File | In the admin page |
|---|---|---|
| Phone, address, hours, links | `src/data/settings.yaml` | Business and fares › Business details |
| Rates per km, charges | `src/data/fares.yaml` | Business and fares › Rates and charges |
| A route or yatra package | `src/content/routes/*.yaml` | Routes and yatra packages |
| A guide (blog post) | `src/content/guides/*.md` | Guides |
| Home-page questions | `src/data/faqs.yaml` | Business and fares › Common questions |
| Customer reviews | `src/data/reviews.yaml` | Business and fares › Customer reviews |
| Button and heading text | `src/i18n/en.json`, `hi.json`, `mr.json` | (edit the file) |

## For a developer

Requires Node 22.

```
npm install
npm run dev      # preview at http://localhost:4321
npm test         # fare, data and message tests
npm run build    # builds dist/ and runs the site checks
```

Every fare on the site comes from `src/lib/fare.ts`, which is used both when the
site is built and in the browser. `npm run build` ends with
`scripts/check-site.mjs`, which stops the publish if a page has a broken link, a
missing title or description, or a fare that could not be worked out.
