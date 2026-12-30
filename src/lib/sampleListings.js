/** Fictional search results for demo mode, so the page can be tried without a listing service. */
const HOMES = [
  ["Two-bedroom with balcony", "410 Sample Avenue, Unit 3B", 1850, 2, 2, 1040, "Apartment"],
  ["Top-floor studio", "77 Example Street, Unit 501", 1295, 0, 1, 520, "Apartment"],
  ["Brick townhome with patio", "9604 Placeholder Road", 2650, 3, 2.5, 1620, "Townhome"],
  ["One-bedroom near the park", "18 Demo Street, Unit 5", 1480, 1, 1, 710, "Apartment"],
  ["Three-bedroom house with yard", "220 Sample Lane", 2900, 3, 2, 1780, "Single-family home"],
  ["Rent on request", "5 Example Court", null, 2, null, null, "Condo"],
];

export const sampleListings = ({ city, state, count }) =>
  HOMES.slice(0, count).map(([title, address, rent, beds, baths, sqft, type], index) => ({
    id: `sample-${index}`,
    url: `https://example.com/listing/${index}`,
    source: "Sample",
    title, address, city, state, zip: "", rent, beds, baths, sqft, type, photo: "",
  }));
