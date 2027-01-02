# Out & About

Type a zip or postal code anywhere in the world and see fun things to do nearby. No sign-up, no login, no ads.
It installs on a phone like an app (an icon on the home screen) and keeps working offline for saved ideas.

- **Travel limit:** driving, bus/train, biking or walking, and how many minutes you're willing to go.
- **Who's going:** everyone, little kids, kids, teens, adults, seniors, or a specific age.
- **Price:** free, $, $$, $$$, or any price.
- **Kinds of fun:** outdoors, museums & culture, games & activities, treats & markets, town events, and
  nightlife & wine (bars, wine bars, wineries, breweries, nightclubs, live music) for adults. The drinking age shown
  matches the country (21+ in the US, 18+ in most places).
- **Town events:** reads the event calendars on official town websites near you, and marks what's happening
  **today** and what's only around for a **limited time**.
- **Moods:** one tap for "Free fun", "With little kids", "Teen hangout", "Date night", "Rainy day" and more.
- **Pick of the day**, a map, directions (Apple Maps on iPhone, Google Maps elsewhere), websites and opening hours.
- **Plan my day:** builds a morning, afternoon, evening or full-day route of nearby stops with times.
- **Saved:** a heart on every idea; saved ideas stay on the phone and can be shared as a text.
- **9 languages:** English, Español, Français, Deutsch, Português, Հայերեն, Русский, 中文, العربية (right-to-left).

## Files

| File | What it is |
|---|---|
| `public/` | The app itself: `index.html`, `app.css`, `app.js`, translations in `i18n/`, icons, `manifest.webmanifest` and `sw.js` (offline support) |
| `server.js` | A small Node server: serves `public/` and reads town event calendars (`/api/city-events`) |
| `pagereader.js` | Reads events from ordinary web pages (used by `server.js`) |
| `tools/build-cloudflare.js` | Rebuilds the Cloudflare copy in `functions/` from `server.js` and `pagereader.js` |
| `render.yaml` | Settings for free hosting on Render |
| `artifact/` | The earlier Claude-artifact versions (need a Claude account; kept for reference) |

## Run it on your computer

Install [Node.js](https://nodejs.org) 18 or newer, then in this folder run

```
node server.js
```

and open http://localhost:8080. Nothing else to install.

## Put it online (free, on Render)

1. Make sure this code is on GitHub.
2. Sign up at https://render.com with your GitHub account.
3. Click **New +** then **Blueprint** (or **Web Service**), and choose this repository and branch.
4. Render reads `render.yaml`: runtime **Node**, start command `node server.js`, plan **Free**.
5. Click **Deploy**. After a minute or two you get a link like `https://out-and-about.onrender.com`.

Open the link on a phone:
- **Android (Chrome):** tap **Install app** at the top, or the browser menu, then **Install app**.
- **iPhone (Safari):** tap **Share**, then **Add to Home Screen**. The app shows this tip the first time.

On the free plan the server sleeps after 15 minutes of no use, so the first visit after a break can take up to a
minute. After that it's fast. Once installed, the app itself opens instantly from the phone's cache.

## Where it's live

- Render (app + server): https://out-and-about-ztrj.onrender.com (free plan; redeploys by itself when this branch changes)
- GitHub Pages (instant, once Pages is turned on): https://hovasapyanarnoanri-ui.github.io/Claude-Code-Project-/

## Make it open instantly: GitHub Pages (free)

Render's free server sleeps after 15 minutes and takes up to a minute to wake. The page itself doesn't need a server,
so it can live on GitHub Pages, which never sleeps. Only town events still come from Render.

1. On GitHub, open the repository, then **Settings**, then **Pages**. Under **Build and deployment**, set **Source** to
   **GitHub Actions**.
2. Go to the **Actions** tab, open **Put the app on GitHub Pages**, and press **Run workflow** (after this it runs by
   itself every time the app changes). The site appears at `https://<your-github-name>.github.io/<repo-name>/`.
3. Put your Render address in `public/config.js` as `window.OA_API`, for example `"https://out-and-about.onrender.com"`,
   so the Pages copy gets town events. You can also put your GoatCounter code there as `window.OA_GOATCOUNTER`.

The app wakes the Render server as soon as the page opens, shows places right away, and adds town events when they arrive.

## Photos, weather and fixing the map

- **Website pictures:** for places without a Commons photo, the app shows the main picture from the place's own
  website (the picture used when its link is shared), credited to the website and linked to it. Town events show
  the picture from the city's event page the same way. The server looks these up at `/api/preview` and remembers
  them for 7 days; the phone remembers them too.
- **Photos** come from Wikimedia Commons when a place on OpenStreetMap links to one (its `wikimedia_commons`, `image`
  or `wikidata` tag). Each photo shows its photographer and license, linked to the photo's page. Other places keep
  their colored picture.
- **Weather** comes from Open-Meteo (free, no key). When it's raining, snowing, stormy, 35°C or hotter, or freezing,
  indoor ideas are listed first, with a button to go back to the normal order.
- **"Wrong info? Fix it"** and **"Missing a place? Add it to the map"** open a note on OpenStreetMap, no account
  needed. Volunteers read the notes and fix the map, which fixes the app for everyone.
- **Busy servers:** the app tries three OpenStreetMap servers, remembers results on the phone for 6 hours, and shows
  results saved from earlier, with a **Try again** button, if every server is busy.

## See how many people use it

The app counts visits, searches, saved ideas, day plans, shares and installs. It keeps daily totals only:
no IP addresses, no cookies and nothing that identifies a person. Visitors are counted once a day with a code
made from a random secret that changes every day and is never saved.

Your private stats page is `https://<your-site>/stats?key=<STATS_KEY>`. On Render, `render.yaml` creates a random
`STATS_KEY` for you: find it under your service, **Environment**. Without the right key the page doesn't exist.

**Keep the numbers for good with GoatCounter (free).** Render's free server wipes its disk when it restarts,
sleeps or updates, so the built-in page above can reset. GoatCounter keeps them forever and uses no cookies:

1. An adult signs up at goatcounter.com (free for non-commercial use) and picks a code, for example
   `outandabout`, which gives the dashboard `outandabout.goatcounter.com`.
2. On Render, open the service, then **Environment**, and set `GOATCOUNTER_CODE` to that code (just `outandabout`,
   not the full address). Save; Render restarts the app.
3. Open the GoatCounter dashboard. Visits show as pageviews; searches, saves, plans, shares, installs, languages
   and "opened as installed app" show as events.

With no code set, the app sends nothing to GoatCounter.

## Put it in the app stores (later)

- **Google Play:** go to https://www.pwabuilder.com, paste the Render link, and download the Android package.
  A Google Play developer account is a one-time $25. PWABuilder explains each step.
- **Apple App Store:** PWABuilder also makes an iOS package, but it needs a Mac with Xcode and an Apple
  developer account ($99 a year). Both stores require the account holder to be 18 or older.

## Where the data comes from

| What | Source | Cost | Coverage |
|---|---|---|---|
| Zip / postal code lookup | OpenStreetMap Nominatim | Free, no key | Worldwide |
| Places (parks, museums, zoos, bowling, playgrounds, bars, wineries…) | OpenStreetMap Overpass API | Free, no key | Worldwide |
| Map | OpenStreetMap tiles with Leaflet | Free | Worldwide |
| Town events | Official town / city websites (found via OpenStreetMap and Wikidata) | Free | Wherever towns publish a calendar |

## How town events are found

1. **Where to look.** The app's own map lookup finds the towns nearby that list an official website, plus the
   nearest libraries, museums, arts centres and theatres with a website, and sends them to `server.js`.
   The server also finds the searched town itself (OpenStreetMap, the address service, then Wikidata).
2. **Calendar platforms read directly:** iCal (`.ics`) feeds, calendar RSS feeds (CivicPlus, Boston-style feeds),
   Trumba, Localist, WordPress "The Events Calendar", LibCal and BiblioCommons (library calendars), and
   schema.org event data.
3. **Any other events page.** `pagereader.js` reads ordinary "Events" and "Calendar" pages: it finds the dates on
   the page (in English, Spanish, French, German, Italian, Portuguese, Dutch and Russian) and the titled link
   next to each one. It also reads event lists kept inside a page's scripts. It looks for the events page from
   the site's links, and tries the usual addresses (`/events`, `/agenda`, `/veranstaltungen`…) in the site's language.
4. **News is never an event.** Links to news, press releases and blog posts are skipped, a page's own events list
   is only trusted on pages about events, and times written to the second (when something was posted) are ignored.
5. Sites that refuse the app's visitor name are left alone; it doesn't pretend to be a browser.
6. Repeating events are listed by their next date. Each event is tagged **Today** and/or **Limited time**;
   ages (including library audiences like "Teens") and "free" are read from the event.
7. Results are cached for an hour. Each visitor is limited to 40 event requests per 10 minutes (a search uses two).

The Cloudflare copy in `functions/` is made from `server.js` and `pagereader.js`: after changing either, run
`node tools/build-cloudflare.js`.

## Good to know

- Travel times are **estimates** from straight-line distance and average speeds. The Directions link gives the real time.
- Place prices are **typical ranges** for that kind of place (parks are free, theme parks are $$$$). A place marked free in OpenStreetMap shows as Free.
- How many places you get depends on how well OpenStreetMap covers the area. Big cities are covered very well; small towns can be thinner.
- The free OpenStreetMap servers are shared by everyone. If lots of people start using the app, it should move to its own server or a paid data provider.

## Put it online (free, on Cloudflare Pages)

The `functions/` folder holds the town-events helper as Cloudflare Pages Functions, so the whole app (including town events) runs on Cloudflare.

1. In the Cloudflare dashboard go to **Workers & Pages**, then **Create**, then **Pages**, then **Connect to Git**, and pick this repository.
2. Build command: leave empty. Build output directory: `public`.
3. Click **Save and Deploy**. You get a link like `https://out-and-about.pages.dev`, and every push to GitHub updates it.
4. Optional: add the variable `GOATCOUNTER_CODE` to count visits with GoatCounter. The private `/stats` page only exists on the Render version.
