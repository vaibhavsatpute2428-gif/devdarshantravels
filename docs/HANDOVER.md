# Owner's guide

This guide is for the person who runs Dev Darshan Travels. You do not need to be
a programmer to use it.

## 1. What you have

- A website in English, Hindi and Marathi, with one page for every route.
- A fare estimator that works out the price from your rates and sends the
  customer to WhatsApp or a phone call.
- An **admin page** at `https://devdarshan.vip/admin/` where you change rates,
  add routes and publish guides.
- No database and no monthly bill. The site is a set of files kept on GitHub.

When you save something in the admin page, the site rebuilds itself and the
change is live in about a minute.

## 2. Put it online (one time)

### Step 1: replace the old site's files

On your laptop, in the folder of your current repository:

1. Delete everything **except** the hidden `.git` folder.
2. Copy in everything from this zip.
3. Open a terminal in that folder and run:

```
git add -A
git commit -m "New website"
git push
```

### Step 2: choose where it is hosted

**Recommended: Cloudflare (free).** Create a free Cloudflare account, choose to
create a new project from a Git repository, and pick this repository. Use these
settings (the labels on screen may differ slightly):

| Setting | Value |
|---|---|
| Framework | Astro |
| Build command | `npm run build` |
| Output folder | `dist` |

Then add `devdarshan.vip` as the custom domain and follow the on-screen steps
to point the domain at Cloudflare.

**Or stay on Netlify.** Nothing needs changing: the file `netlify.toml` tells
Netlify how to build the site. Be aware that a free Netlify account opened after
4 September 2025 allows about 20 publishes a month, and each save in the admin
page is one publish. If you run out, changes wait until the next month.

### Step 3: connect the admin page

1. The admin page is already connected to the website's GitHub repository.
   On GitHub, open Settings › Developer settings › Personal access tokens ›
   Fine-grained tokens and create a token:
   - Repository access: **only this repository**
   - Permissions › Contents: **Read and write**
   - Expiry: one year (set a reminder to renew it)
2. Open `https://devdarshan.vip/admin/`, choose **Sign In with Token** and paste
   the token. Your browser remembers it.

Keep the token private. Anyone who has it can change the website.

## 3. Check these first

These were filled in for you and need your confirmation.

| Item | Where | What to check |
|---|---|---|
| The ₹1,000 charge | Rates and charges | It is named "Driver allowance". Rename it, change it or split it into separate charges. |
| Tolls and parking | Rates and charges | Shown as "paid at actuals". If you include them, change "How it is shown". |
| Tuljapur distance | Routes › Tuljapur | 727 km round trip came from the old site and looks high. Correct it, then untick "Owner still needs to confirm". |
| Drive times and road notes | Each route | Written from general knowledge. Correct anything that does not match your experience. |
| Temple greetings and the brand line | Each route; Business details | Check the wording in Marathi. |
| Hindi and Marathi text | Whole site | Ask a native speaker to read it once. |
| Business details | Business details | Add address, hours, email, start year and your Google links. Empty fields are simply not shown. |
| "Stay and meals are not included" | Routes › Ashtavinayak › Questions | Change this answer if your policy differs. |

## 4. Everyday jobs

### Change a rate
Admin › Business and fares › Rates and charges › open the car › change
**Rate per km** › Save. Every fare on every page updates.

### Add or change a charge
Same screen, under **Charges added to the distance**. For each charge you choose:

- **Charged:** once per trip, per day, per km, or a percentage.
- **How it is shown:** added into the fare, or listed as "paid at actuals".
- **Only for these cars:** leave empty for all cars.

The customer always sees one total, with the sum behind it.

### Bill a minimum distance per day
Same screen › **Minimum km billed per day**. `0` is off. When it is on, the
estimator shows a Days control.

### Add a route
Admin › Routes and yatra packages › New. Fill in the English tab first:

1. **Page address:** `pune-to-akkalkot-cab` style. This is what people search for.
2. **Round-trip distance in km.** The fare is worked out from this.
3. Name, temple, introduction, roads, tips, places to add and questions.

Then fill in the Hindi and Marathi tabs. Anything you leave empty there shows
the English text until you translate it.

Write each route's introduction and tips about **that** route. Pages that repeat
each other do badly on Google.

### Offer a fixed price on one route
Open the route › **Fixed prices** › add the car's short code and the price.

### Show an offer or festival notice
Admin › Business details › **Announcement bar** › tick "Show the bar".

### Add a customer review
Admin › Business and fares › Customer reviews. Add only real reviews, with the
customer's permission. The reviews section appears on the home page once there
is at least one.

### Publish a guide
Admin › Guides. Twelve drafts are waiting there as your content calendar, one
for each season. Open one, write it in your own words, add a detail from a real
trip, fill in the search description, untick **Draft** and save.

## 5. If a change does not appear

Each time the site rebuilds it checks itself. If it finds a broken link, a
missing title or a fare it cannot work out, it **does not publish**, and the
live site stays as it was. Your host emails you and shows the reason in its
deploy log. The usual causes:

- A distance or amount typed as text ("three hundred") instead of a number.
- A route's page address changed after other pages linked to it.
- A guide published with an empty title.

Correct it in the admin page and save again.

## 6. What comes next

- **More routes.** The plan lists ten more Maharashtra temples (Bhimashankar,
  Akkalkot, Jejuri and others), three yatras outside the state and eight
  city-to-city routes. They need your confirmed distances.
- **Photos.** The site uses drawn artwork. Your own photos from trips will do
  more for trust than anything else.
- **Google Business Profile.** See `SEO-ROUTINE.md`. For "near me" searches it
  matters as much as the website.
