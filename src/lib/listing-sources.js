/**
 * The services the rental search can use, how to ask each one, and how to turn its answer into
 * one shape. No keys here: listing-search.js adds them on the server.
 */
export const SOURCES = [
  { value: "zillow-rentals", label: "Zillow", provider: "listingrail" },
  { value: "apartments-com", label: "Apartments.com", provider: "listingrail" },
  { value: "zumper", label: "Zumper", provider: "listingrail" },
  { value: "realtor", label: "Realtor.com", provider: "listingrail" },
  { value: "redfin-rentals", label: "Redfin", provider: "listingrail" },
  { value: "housingfeed", label: "HousingFeed", provider: "apify" },
];
export const sourceFor = (value) => SOURCES.find((source) => source.value === value);

export const PROVIDERS = {
  listingrail: { name: "Listingrail" },
  apify: { name: "Apify" },
};

/** Apify's free plan returns at most 50 listings a run. */
export const COUNTS = [10, 20, 50];

const STATES =
  "AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC District of Columbia,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming"
    .split(",")
    .map((entry) => [entry.slice(0, 2), entry.slice(3)]);

/** "TX" for "tx" or "Texas", and "" for anything that is not a US state. */
export function stateCode(value) {
  const text = String(value ?? "").trim().toLowerCase();
  return STATES.find(([code, name]) => code.toLowerCase() === text || name.toLowerCase() === text)?.[0] ?? "";
}

const positive = (value) => {
  const number = typeof value === "string" ? Number(value.replace(/[$,\s]/g, "")) : value;
  return Number.isFinite(number) && number > 0 ? number : null;
};
// A studio has 0 bedrooms, which is not the same as "not stated".
const countOf = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
};
const text = (value) => (typeof value === "string" ? value.trim() : "");
const webLink = (value) => (/^https?:\/\//i.test(text(value)) ? text(value) : "");

/** Checks the search form's values. Throws an error whose message can be shown. */
export function cleanCriteria(input) {
  const source = sourceFor(input?.source);
  if (!source) throw new Error("Choose where to search.");
  const city = text(input.city).slice(0, 80);
  const state = stateCode(input.state);
  if (!city) throw new Error("Enter a city.");
  if (!state) throw new Error("Enter a US state, such as TX.");
  return {
    source: source.value,
    city,
    state,
    maxRent: positive(input.maxRent),
    minBeds: positive(input.minBeds),
    count: COUNTS.includes(Number(input.count)) ? Number(input.count) : 20,
  };
}

/** The web request for a search: only the filters are sent, never anything about a client. */
export function buildRequest({ source, city, state, maxRent, minBeds }, count, key) {
  const post = (url, body) => ({
    url,
    options: {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
    },
  });
  if (sourceFor(source).provider === "apify") {
    // maxTotalChargeUsd is a second stop, on Apify's side, for the cost of one run.
    return post(
      `https://api.apify.com/v2/acts/housingfeed~rental-listings-api/run-sync-get-dataset-items?maxItems=${count}&maxTotalChargeUsd=0.5&timeout=50`,
      {
        city,
        state,
        maxItems: count,
        ...(maxRent && { maxRent }),
        ...(minBeds && { minBeds }),
      },
    );
  }
  return post("https://listingrail.com/v1/listings/search", {
    source,
    location: `${city}, ${state}`,
    type: "rent",
    limit: count,
    ...(maxRent && { maxPrice: maxRent }),
    ...(minBeds && { minBeds }),
  });
}

const TYPES = [
  [/town/i, "Townhome"],
  [/condo/i, "Condo"],
  [/duplex/i, "Duplex"],
  [/multi/i, "Multi-family"],
  [/apartment|studio|flat/i, "Apartment"],
  [/house|single|home/i, "Single-family home"],
];
const homeType = (value) => TYPES.find(([pattern]) => pattern.test(text(value)))?.[1] ?? "";

const photoLink = (photo) => webLink(typeof photo === "string" ? photo : (photo?.url ?? photo?.href));

function listing(values) {
  const { address, city, title } = values;
  return { ...values, title: title || address || `Rental in ${city}` };
}

/** The listings in a service's answer, in the site's own shape. */
export function readListings({ source, city, state }, body) {
  const place = (itemCity, itemState) => ({
    city: text(itemCity) || city,
    state: stateCode(itemState) || state,
  });

  if (sourceFor(source).provider === "apify") {
    return (Array.isArray(body) ? body : [])
      .filter((item) => item?.url)
      .map((item) =>
        listing({
          id: String(item.id ?? item.url),
          url: webLink(item.url),
          source: text(item.publisher_company) || text(item.publisher_name) || "HousingFeed",
          title: text(item.title),
          address: text(item.street) || text(item.address),
          ...place(item.city, item.state),
          zip: text(item.zip),
          rent: positive(item.rent_usd) ?? positive(item.rent_min),
          beds: countOf(item.beds),
          baths: countOf(item.baths),
          sqft: positive(item.sqft_min),
          type: homeType(item.property_type),
          photo: photoLink(item.image) || photoLink(item.images?.[0]),
        }),
      );
  }
  return (Array.isArray(body?.listings) ? body.listings : [])
    .filter((item) => item?.url)
    .map((item) =>
      listing({
        id: String(item.id ?? item.url),
        url: webLink(item.url),
        source: sourceFor(source).label,
        title: text(item.title),
        address: text(item.address),
        ...place(item.city, item.region),
        zip: text(String(item.postal_code ?? "")),
        rent: positive(item.price),
        beds: countOf(item.beds),
        baths: countOf(item.baths),
        sqft: /m/i.test(text(item.area_unit)) ? null : positive(item.area),
        type: homeType(item.property_type),
        photo: photoLink(item.photos?.[0]),
      }),
    );
}

/** Portals don't all apply the filters themselves. A listing that doesn't state a value still fits. */
export function fitsFilters({ rent, beds }, { maxRent, minBeds }) {
  return !(maxRent && rent && rent > maxRent) && !(minBeds && beds !== null && beds < minBeds);
}
