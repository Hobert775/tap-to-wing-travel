/**
 * Rebuilds the rows of the `airports` table, which are too large to live in a migration.
 * In a folder holding airports.csv and countries.csv from https://ourairports.com/data/
 * (public domain), with `tz-lookup` installed, run this file, then load the result into an empty table:
 *   psql -c "\\copy public.airports (iata_code,name,city,country,country_code,latitude,longitude,time_zone,size_rank,keywords) FROM 'airports-load.csv' WITH (FORMAT csv, FORCE_NOT_NULL (keywords))"
 * Then run the two UPDATE statements in drizzle/migrations/0009_portuguese_place_names.sql,
 * which fill the Portuguese names.
 */
const fs = require("fs");
const tzlookup = require("tz-lookup");

function parse(text) {
  const rows = []; let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

const countries = Object.fromEntries(parse(fs.readFileSync("countries.csv", "utf8")).map((c) => [c.code, c.name]));
const rank = { large_airport: 4, medium_airport: 3, small_airport: 2, seaplane_base: 1, heliport: 1 };
const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
const clean = (s) => s.replace(/\s*\([^)]*\)\s*/g, " ").trim();

const seen = new Set();
const values = parse(fs.readFileSync("airports.csv", "utf8"))
  .filter((a) => /^[A-Z]{3}$/.test(a.iata_code) && a.type !== "closed" && !seen.has(a.iata_code) && seen.add(a.iata_code))
  .map((a) => {
    const lat = Number(a.latitude_deg), lon = Number(a.longitude_deg);
    const city = clean(a.municipality) || clean(a.name);
    const size = (rank[a.type] ?? 1) * 2 + (a.scheduled_service === "yes" ? 1 : 0);
    return [a.iata_code, a.name, city, countries[a.iso_country] ?? a.iso_country, a.iso_country, lat.toFixed(5), lon.toFixed(5), tzlookup(lat, lon), size, a.keywords.slice(0, 200)].map(q).join(",");
  });
fs.writeFileSync("airports-load.csv", values.join("\n") + "\n");
console.log(values.length, "airports");
