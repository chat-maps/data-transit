// build.mjs's helpers (moved from chat-maps/website test/transit.test.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { splitCSV, wait, parseCSV, feedList } from "../build.mjs";

test("GTFS build helpers", () => {
  assert.deepEqual(splitCSV('1,"Queen, River",,3'), ["1", "Queen, River", "", "3"]);
  assert.deepEqual(splitCSV('a,"say ""hi""",b'), ["a", 'say "hi"', "b"]);
  // Busier direction, average wait in the band.
  assert.equal(wait({ 0: [600, 615, 630, 645], 1: [600, 630] }, 600, 660), 15);
  assert.equal(wait({ 0: [500] }, 600, 660), null);
});

test("the feeds to build: the catalogue's active ones in the countries asked for", () => {
  const csv = [
    "id,data_type,location.country_code,provider,name,status,redirect.id,urls.authentication_type,urls.latest,urls.license,note",
    'mdb-1,gtfs,CA,Grand River Transit,,active,,0,https://x/1.zip,https://lic,"a note, with a comma\nand a line break"',
    "mdb-2,gtfs,CA,Old Transit,,deprecated,,0,https://x/2.zip,,",
    "mdb-3,gtfs,CA,Keyed Transit,,active,,2,https://x/3.zip,,",
    "mdb-4,gtfs,US,US Transit,,active,,0,https://x/4.zip,,",
    "mdb-5,gtfs,CA,Moved Transit,,active,mdb-9,0,https://x/5.zip,,",
    "gbfs-6,gbfs,CA,Bikes,,active,,0,https://x/6.json,,",
  ].join("\r\n");
  assert.equal(parseCSV(csv)[0].note, "a note, with a comma\nand a line break");
  const list = feedList({ catalog: { countries: ["CA"] }, networks: { "mdb-1": ["GRT"] }, feeds: [{ id: "extra", name: "Extra", url: "https://y" }] }, csv);
  assert.deepEqual(list.map((f) => f.id), ["mdb-1", "extra"]);
  assert.deepEqual(list[0], { id: "mdb-1", name: "Grand River Transit", url: "https://x/1.zip", country: "CA", license: "https://lic", networks: ["GRT"] });
});

test("feeds.json parses, and every feed listed by hand has an id and a url", () => {
  const config = JSON.parse(readFileSync(new URL("../feeds.json", import.meta.url), "utf8"));
  for (const f of config.feeds || []) assert.ok(f.id && f.url, JSON.stringify(f));
});
