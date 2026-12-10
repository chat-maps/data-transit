# data-transit

How often transit routes run, built from agencies' open GTFS timetables, for [Chat Maps](https://maps.cldellow.com) ([chat-maps/website](https://github.com/chat-maps/website)). The app uses it to shade routes by frequency and to answer "frequent buses", since OSM's `interval` tags are often missing.

## Which feeds

`feeds.json`:
- **The catalogue:** every active GTFS feed in the [Mobility Database](https://mobilitydatabase.org) for the countries listed (Canada and the US so far) that downloads without a key. Each is fetched from the database's own copy.
- **By hand:** any other feeds, listed in `feeds`.
- **Networks:** OSM `network`/`operator` values for a feed, for when its agency names don't match OSM's.

## Building

```bash
node build.mjs                 # every feed, into out/
node build.mjs mdb-2 mdb-3     # just these
node build.mjs --out DIR       # somewhere else
```

Needs Node 22+ and `unzip`. To try a local build in the app, build into the website checkout's `data/transit/`, which the app prefers when present:

```bash
node build.mjs mdb-2 --out ../website/data/transit
```

`npm test` runs the helpers' tests.

## Publishing

The **Transit data** workflow runs every Monday, on changes to `feeds.json` or `build.mjs`, or by hand. It starts from the last published build, so a feed that fails to download keeps its previous data. It then:
1. Uploads the new build to the chat-maps R2 bucket under `site/transit/<version>/`.
2. Writes the pointer `site/transit/latest.json`, which is what the app reads: `{ "version", "base", "timestamp" }`.
3. Keeps the current and previous builds, and deletes older ones.

## The files

**`index.json`** has one entry per feed: `{ name, bbox: [w, s, e, n], built }`. The app uses it to see which feeds cover an area.

**`<feed-id>.json`** has one file per feed. Everything in it comes from the feed or is worked out from it:

| Field | From |
|---|---|
| `id`, `name`, `license`, `networks` | the catalogue entry, or `feeds.json` |
| `agencies` | `agency.txt` |
| `bbox` | derived: the box around the feed's stops |
| `valid` | derived: the first and last service dates in the calendar |
| `days` | derived: the typical weekday (Tue–Thu), Saturday and Sunday used. Each is the day with the most trips in the next three weeks, so holidays are avoided. |
| `built` | the date of the build |
| `routes.<route_id>.ref`, `name`, `color`, `textColor`, `agency` | `routes.txt` |
| `routes.<route_id>.type` | derived: GTFS `route_type` as OSM `route=*` |
| `routes.<route_id>.waits` | derived: the average minutes between departures, in the busier direction, for the peak (7–9), midday (10–15) and evening (19–22) on a weekday, and 10–18 on Saturday and Sunday. `null` means no departures in that band. |
| `routes.<route_id>.span` | derived: the first and last weekday departures, `"HH:MM"` |

## Licence

- **Code:** MIT (see [LICENSE](LICENSE)).
- **Data:** each feed's data is under that agency's own open-data licence. A feed's file records it in `license`, and the Mobility Database page for the feed links it.

The history of `build.mjs`, `feeds.json` and the workflow was carried over from chat-maps/website.
