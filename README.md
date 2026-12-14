# Out & About

Type a zip or postal code anywhere in the world and see fun things to do nearby.

- **Travel limit:** pick driving, bus/train, biking or walking, and how many minutes you're willing to go.
- **Who's going:** everyone, little kids, kids, teens, adults, seniors, or a specific age.
- **Price:** free, $, $$, $$$, or any price.
- **Kinds of fun:** outdoors, museums & culture, games & activities, nightlife (adults), town events, concerts & shows.
- **Town events:** reads the event calendars on the official websites of the towns near you, and marks what's
  happening **today** and what's only around for a **limited time** (festivals, pop-ups, exhibits "through Jan 5").
- A map, directions links (Google Maps), websites, and opening hours where known.
- Your choices are remembered in your browser.

## How to use it

**Full version (with town events):** install [Node.js](https://nodejs.org) 18 or newer, then in this folder run

```
node server.js
```

and open http://localhost:8080. Nothing else to install.

**Quick version:** double-click `index.html`. Everything works except town events, because a web page on its own
isn't allowed to read other websites. The small helper server (`server.js`) does that part.

## Where the data comes from

| What | Source | Cost | Coverage |
|---|---|---|---|
| Zip / postal code lookup | OpenStreetMap Nominatim | Free, no key | Worldwide |
| Places (parks, museums, zoos, bowling, playgrounds, bars…) | OpenStreetMap Overpass API | Free, no key | Worldwide |
| Town events | Official town / city websites (found via OpenStreetMap and Wikidata) | Free | Wherever towns publish a calendar |
| Live events (concerts, shows, sports, family events) | Ticketmaster Discovery API | Free key | US, Canada, UK, Ireland, Australia, NZ, Mexico, much of Europe |

To turn on live events, get a free key at https://developer.ticketmaster.com/, then paste it into
"Turn on live events" in the app.

## How town events are found

1. `server.js` looks up the towns within your travel range that have an official website (OpenStreetMap, then Wikidata).
2. On each website it looks for an events calendar: iCal (`.ics`) feeds, calendar RSS feeds (including CivicPlus,
   which many US city sites use), WordPress event calendars, and schema.org event data built into event pages.
   Plain news feeds are skipped. Only items with an event date count.
3. Repeating events (weekly storytime, etc.) are listed by their next date.
4. Each event is tagged **Today** and/or **Limited time** (runs over several days, or says "pop-up", "through …",
   "limited time"). Ages and "free" are read from the event's wording.
5. Results are cached for an hour.

If your town's site isn't picked up, open **City & town websites** in the app and paste the town's website or its
calendar link (an `.ics` or RSS link works best).

## Good to know

- Travel times are **estimates** based on straight-line distance with average speeds. The Directions link gives the real time.
- Place prices are **typical ranges** for that kind of place (e.g. parks are free, theme parks are $$$$). A place marked free in OpenStreetMap shows as Free.
- How many places you get depends on how well OpenStreetMap covers the area. Big cities are covered very well, and small towns can be thinner.
- Town websites differ a lot. Many work, and some have no readable calendar. The app lists which sites it checked and
  how many events it found on each.
- The free OpenStreetMap servers are shared by everyone. If many people use this app, it should move to its own server or a paid data provider.

## Put it online (free, on Render)

1. Make sure this code is on GitHub (on the `main` branch, or pick the branch it's on in step 4).
2. Sign up at https://render.com with your GitHub account.
3. Click **New +** then **Web Service**, and choose this repository.
4. Render reads `render.yaml`, so the settings are filled in: runtime **Node**, start command `node server.js`, plan **Free**.
5. Click **Deploy**. After a minute or two you get a link like `https://out-and-about.onrender.com`. Open it on any phone.

On a phone, use the browser's **Share** then **Add to Home Screen** to get an app icon.

On the free plan the app goes to sleep after 15 minutes of no use, so the first visit after a break takes up to a
minute to load. After that it's fast.
