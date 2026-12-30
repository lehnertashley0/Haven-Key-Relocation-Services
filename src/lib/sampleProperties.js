// Demonstration content only. These are illustrative property records used to
// show how recommendations look — they are not real, available listings.

export const heroImage =
  "/images/apartments-pool.webp";

export const sampleProperties = [
  {
    id: "sample-1",
    title: "Two-Bedroom with a Balcony",
    city: "Boise",
    state: "ID",
    listing_type: "Rent",
    price: 1890,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1080,
    property_type: "Apartment",
    photo: "/images/apartments-balconies.webp",
    note: "Balcony big enough for a table, a dog run on site, and one reserved parking spot included in the rent.",
  },
  {
    id: "sample-2",
    title: "Bright Apartment with a New Kitchen",
    city: "Wichita",
    state: "KS",
    listing_type: "Rent",
    price: 2350,
    bedrooms: 2,
    bathrooms: 1,
    sqft: 960,
    property_type: "Apartment",
    photo: "/images/apartment-kitchen.webp",
    note: "Ten minutes to the hospital district, in-unit laundry, and dogs up to 60 pounds are welcome.",
  },
  {
    id: "sample-3",
    title: "Garden Community with a Pool",
    city: "Overland Park",
    state: "KS",
    listing_type: "Rent",
    price: 2100,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1120,
    property_type: "Apartment",
    photo: "/images/apartments-pool.webp",
    note: "Covered parking, a pool and a gym, and the leasing office offers virtual tours.",
  },
  {
    id: "sample-4",
    title: "Furnished Studio Downtown",
    city: "Portland",
    state: "ME",
    listing_type: "Rent",
    price: 1750,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 520,
    property_type: "Apartment",
    photo: "/images/apartment-studio.webp",
    note: "Furnished with a six-month lease, so you can settle in before you choose a neighborhood.",
  },
  {
    id: "sample-5",
    title: "Top-Floor Apartment Downtown",
    city: "Burlington",
    state: "VT",
    listing_type: "Rent",
    price: 2450,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1240,
    property_type: "Apartment",
    photo: "/images/apartments-modern.webp",
    note: "Elevator building with secure parking, and a short walk to the office.",
  },
  {
    id: "sample-6",
    title: "Brick Townhome on a Quiet Block",
    city: "Meridian",
    state: "ID",
    listing_type: "Rent",
    price: 2950,
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 1640,
    property_type: "Townhome",
    photo: "/images/townhome-brick.webp",
    note: "Room for the kids, a driveway for two cars, and quick access to the interstate.",
  },
];

export function formatPrice(property) {
  if (property.listing_type === "Rent") {
    return `$${Number(property.price || 0).toLocaleString("en-US")}/mo`;
  }
  return `$${Number(property.price || 0).toLocaleString("en-US")}`;
}