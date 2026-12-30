// The service in the order a client lives it. The home page, How It Works and Find a Rental all
// read from here, so the promise is worded once.
export const JOURNEY = [
  {
    id: "profile",
    title: "Tell us what you need",
    body: "Your city, budget, move date, bedrooms, pets and must-haves. It takes about five minutes, and this part is free.",
    detail:
      "Your specialist reads it, introduces themselves in your private messages, and tells you exactly what the search costs before you pay for anything.",
  },
  {
    id: "search",
    title: "We do the searching",
    body: "Choose your package and pay, and the search begins. We go through rental sites and apartment communities, check what's available, and share the ones that fit.",
    detail:
      "The homes we pick appear in your private dashboard as your specialist shares them, each with a note on why it fits. Save the ones you like and pass on the rest. If none of them feel right, tell us why and we adjust the search.",
  },
  {
    id: "tours",
    title: "We book your tours",
    body: "Tell us when you're free. We contact the property and set up a visit in person, or a virtual tour if you're still far away.",
    detail:
      "You don't chase leasing offices or landlords. The times land in your messages, and if a place gets rented first, we tell you and move on.",
  },
  {
    id: "keys",
    title: "You apply and get your keys",
    body: "Found the one? We ask the property to send you the application. You apply with them, get approved, and move in.",
    detail:
      "The property handles the application, approval and lease directly with you. We're still a message away while you wait to hear back.",
  },
];
