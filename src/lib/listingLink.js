import { stateCode } from "@/lib/listing-sources";

const SITES = {
  "zillow.com": "Zillow", "apartments.com": "Apartments.com", "realtor.com": "Realtor.com",
  "redfin.com": "Redfin", "trulia.com": "Trulia", "hotpads.com": "HotPads", "zumper.com": "Zumper",
  "rent.com": "Rent.com", "homes.com": "Homes.com", "craigslist.org": "Craigslist",
};
// The word that ends a street name, with any unit after it. The city follows.
const STREET =
  /^(.*\b(?:st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|boulevard|ct|court|way|pl|place|cir|circle|pkwy|parkway|ter|terrace|trl|trail|hwy|highway|loop|sq|square|plz|plaza|run|row|path|cv|cove)\b(?:\s(?:n|s|e|w|ne|nw|se|sw)\b)?(?:\s(?:apt|unit|ste|suite|lot)\s\S+|\s#\s?\S+)?)\s+(.+)$/i;

const words = (slug) => decodeURIComponent(slug).replace(/[-_]+/g, " ").trim();
const capitals = (value) => value.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());

/**
 * What a listing's web address says about the home, or null if it isn't a web link. The page
 * itself is never opened, so nothing is copied from it. The team checks and fills in the rest.
 */
export function readListingLink(link) {
  let url;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol)) return null;
  const host = url.hostname.replace(/^www\./, "");
  const site = Object.keys(SITES).find((known) => host === known || host.endsWith(`.${known}`));
  // The rest of the address can carry the team's own search or tracking codes.
  const home = { external_url: site ? url.origin + url.pathname : url.href, listing_source: SITES[site] ?? host };

  let parts;
  try {
    parts = url.pathname.split("/").filter(Boolean).map(words);
  } catch {
    return home;
  }
  // Zillow: "410 Glenwood Ave APT 3B Raleigh NC 27603". Realtor.com adds its own number at the end.
  for (const part of parts) {
    const match = part.match(/^(\d.*)\s([a-z]{2})\s(\d{5})(?:\sM[\d\s]+)?$/i);
    if (match && stateCode(match[2])) {
      const [, address, city] = match[1].match(STREET) ?? [null, match[1], ""];
      return { ...home, address: capitals(address), city: capitals(city), state: stateCode(match[2]), zip: match[3] };
    }
  }
  // Zillow buildings: "/apartments/austin tx/the name/5XjR". Other sites order theirs differently.
  if (site !== "zillow.com") return home;
  for (const [index, part] of parts.entries()) {
    const match = part.match(/^([a-z .']+)\s([a-z]{2})$/i);
    if (match && stateCode(match[2])) {
      const name = parts[index + 1];
      return {
        ...home,
        city: capitals(match[1]),
        state: stateCode(match[2]),
        ...(name && /[a-z]{3}/i.test(name) && { title: capitals(name) }),
      };
    }
  }
  return home;
}
