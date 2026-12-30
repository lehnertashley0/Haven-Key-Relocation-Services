// Demonstration content only. These are illustrative property records used to
// show how recommendations look — they are not real, available listings.

export const heroImage =
  "/images/raleigh-craftsman.webp";

export const sampleProperties = [
  {
    id: "sample-1",
    title: "Craftsman Family Home",
    city: "Raleigh",
    state: "NC",
    listing_type: "Rent",
    price: 2850,
    bedrooms: 4,
    bathrooms: 2.5,
    sqft: 2480,
    property_type: "Single-family home",
    photo:
      "/images/raleigh-craftsman.webp",
    note: "Walkable to a highly rated elementary school, fenced yard for the dogs, and a garage that fits two cars.",
  },
  {
    id: "sample-2",
    title: "Open-Plan Kitchen Townhome",
    city: "Denver",
    state: "CO",
    listing_type: "Buy",
    price: 615000,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1940,
    property_type: "Townhome",
    photo:
      "/images/denver-townhome.webp",
    note: "Ten minutes to the hospital district — a strong fit for a short commute and low exterior maintenance.",
  },
  {
    id: "sample-3",
    title: "Spanish Colonial with Courtyard",
    city: "Scottsdale",
    state: "AZ",
    listing_type: "Rent",
    price: 3200,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 2110,
    property_type: "Single-family home",
    photo:
      "/images/scottsdale-courtyard.webp",
    note: "Single-level layout, covered parking, and a private courtyard — good for heat-sensitive pets.",
  },
  {
    id: "sample-4",
    title: "Coastal Cottage Near the Village",
    city: "Portland",
    state: "ME",
    listing_type: "Buy",
    price: 749000,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1780,
    property_type: "Single-family home",
    photo:
      "/images/portland-cottage.webp",
    note: "Quiet street, mature landscaping, and a finished attic that works as a home office.",
  },
  {
    id: "sample-5",
    title: "Skyline Townhome",
    city: "Charlotte",
    state: "NC",
    listing_type: "Rent",
    price: 2450,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1420,
    property_type: "Townhome",
    photo:
      "/images/charlotte-skyline.webp",
    note: "Elevator building with secure parking — ideal for a six-month assignment downtown.",
  },
  {
    id: "sample-6",
    title: "Brick Colonial on a Quiet Block",
    city: "Fairfax",
    state: "VA",
    listing_type: "Buy",
    price: 865000,
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2760,
    property_type: "Single-family home",
    photo:
      "/images/fairfax-colonial.webp",
    note: "Basement in-law suite, quick access to the Beltway, and a school pyramid that matches your shortlist.",
  },
];

export function formatPrice(property) {
  if (property.listing_type === "Rent") {
    return `$${Number(property.price || 0).toLocaleString("en-US")}/mo`;
  }
  return `$${Number(property.price || 0).toLocaleString("en-US")}`;
}