import { localDay } from "@/lib/format";
import { sampleProperties } from "@/lib/sampleProperties";

// Fictional sample records, the same ones the Base44 version carried.

export const DEMO_USERS = [
  { id: "demo-admin", email: "admin@example.com", full_name: "Haven & Key Admin", role: "admin" },
  { id: "demo-whitfield", email: "whitfield.sample@example.com", full_name: "The Whitfield Family", role: "user" },
  { id: "demo-alvarez", email: "alvarez.sample@example.com", full_name: "Jordan Alvarez", role: "user" },
  { id: "demo-reyes", email: "reyes.sample@example.com", full_name: "Captain A. Reyes", role: "user" },
];

const stamp = (date) => ({ created_date: date, updated_date: date });

const SPECIALISTS = [
  {
    id: "specialist-maggie",
    name: "Maggie Ellison",
    title: "Senior Relocation Specialist",
    email: "maggie@havenandkey.com",
    phone: "(704) 555-0142",
    bio: "Twelve years helping families and PCS households land well in the Southeast. I start with schools and commute, then work outward from there.",
    regions: ["Southeast", "Mid-Atlantic"],
  },
  {
    id: "specialist-daniel",
    name: "Daniel Okafor",
    title: "Relocation Specialist — West",
    email: "daniel@havenandkey.com",
    phone: "(720) 555-0198",
    bio: "I focus on mountain-west purchases and rentals, with a soft spot for first-time buyers relocating for work. I will tell you when a market is overpriced.",
    regions: ["Mountain West", "Pacific Northwest"],
  },
  {
    id: "specialist-priya",
    name: "Priya Raman",
    title: "Corporate & Healthcare Relocations",
    email: "priya@havenandkey.com",
    phone: "(619) 555-0117",
    bio: "Short-notice assignments near hospitals and corporate campuses are my specialty, including furnished and month-to-month options.",
    regions: ["Southwest", "Texas"],
  },
];

// Listing details beyond what the public sample cards already hold, in the same order.
const PROPERTY_DETAILS = [
  {
    address: "1420 Bellwood Drive",
    zip: "27605",
    description:
      "A four-bedroom craftsman on a quiet street with a fenced back yard, attached two-car garage and a finished bonus room upstairs. Kitchen opens to a screened porch.",
    extraNote: "Lease starts are flexible by a few weeks.",
    availability_verified_date: "2026-12-15",
    added_by: "Maggie Ellison",
  },
  {
    title: "Open-Plan Townhome Near the Hospital District",
    address: "880 Ashbury Court",
    zip: "80218",
    description:
      "Three-bedroom townhome with a marble island kitchen, sage cabinetry and a private roof deck. Two-car attached garage and low exterior maintenance.",
    extraNote: "HOA covers roof and snow removal.",
    availability_verified_date: "2026-12-14",
    added_by: "Daniel Okafor",
  },
  {
    address: "2210 Vista Verde Lane",
    zip: "85251",
    description:
      "Single-level stucco home with a walled courtyard, covered parking for two vehicles and desert landscaping on a drip system.",
    extraNote: "Landlord accepts two dogs under 60 lbs.",
    availability_verified_date: "2026-12-11",
    added_by: "Priya Raman",
  },
  {
    address: "18 Wharf Street",
    zip: "04101",
    description:
      "White clapboard cottage with a brick walk, hydrangeas along the fence and a finished attic used as a home office.",
    extraNote: "Heating is newer; roof is original to a 2016 renovation.",
    availability_verified_date: "2026-12-09",
    added_by: "Daniel Okafor",
  },
  {
    address: "540 Tryon Street, Unit 12",
    zip: "28202",
    description:
      "Two-bedroom corner unit with floor-to-ceiling windows, city views and one reserved space in a secure garage.",
    extraNote: "Furnished option available for a small premium.",
    availability_verified_date: "2026-12-16",
    added_by: "Maggie Ellison",
  },
  {
    address: "9604 Oakhaven Road",
    zip: "22031",
    description:
      "Classic brick colonial with a stone walk, boxwood hedges and a finished basement with an in-law suite.",
    extraNote: "Some cosmetic updating expected in the kitchen.",
    availability_verified_date: "2026-12-13",
    added_by: "Maggie Ellison",
  },
];

function properties() {
  return sampleProperties.map(({ id, photo, note, ...listing }, index) => {
    const { extraNote, ...details } = PROPERTY_DETAILS[index];
    return {
      ...listing,
      ...details,
      id: id.replace("sample", "property"),
      photos: [photo],
      specialist_notes: `${note} ${extraNote}`,
      listing_source: "Demonstration data",
      external_url: "",
      status: "Published",
      is_sample: false,
      ...stamp(`2026-12-20T09:0${index}:00.000Z`),
    };
  });
}

const PROFILES = [
  {
    id: "profile-whitfield",
    customer_email: "whitfield.sample@example.com",
    customer_name: "The Whitfield Family",
    phone: "(919) 555-0134",
    current_city: "Columbus",
    current_state: "OH",
    destination_city: "Raleigh",
    destination_state: "NC",
    preferred_zip_codes: "27605, 27608, 27609",
    relocation_date: "2027-02-15",
    move_type: "Rent",
    max_budget: 3200,
    bedrooms: 4,
    bathrooms: 2.5,
    property_type: "Single-family home",
    min_sqft: 2200,
    has_pets: true,
    pet_details: "2 dogs — one lab mix, one beagle",
    parking_requirements: "Two cars, garage preferred",
    desired_neighborhoods: "Five Points, North Hills, or within 20 minutes of downtown",
    additional_preferences: "Strong elementary school, fenced yard, 12-month lease starting mid-February.",
    specialist_id: "specialist-maggie",
    specialist_name: "Maggie Ellison",
    stage: "Recommendations sent",
    admin_notes: "Sample record for demonstration. Warm lead, moving for a corporate transfer.",
  },
  {
    id: "profile-alvarez",
    customer_email: "alvarez.sample@example.com",
    customer_name: "Jordan Alvarez",
    phone: "(614) 555-0190",
    current_city: "Austin",
    current_state: "TX",
    destination_city: "Denver",
    destination_state: "CO",
    preferred_zip_codes: "80218, 80206",
    relocation_date: "2027-01-20",
    move_type: "Buy",
    max_budget: 650000,
    bedrooms: 3,
    bathrooms: 2,
    property_type: "Townhome",
    min_sqft: 1700,
    has_pets: false,
    pet_details: "",
    parking_requirements: "Attached garage",
    desired_neighborhoods: "City Park West, Cheesman Park",
    additional_preferences: "Short commute to the hospital district, low maintenance exterior.",
    specialist_id: "specialist-daniel",
    specialist_name: "Daniel Okafor",
    stage: "In research",
    admin_notes: "Sample record for demonstration. Pre-approved, targeting a spring close.",
  },
  {
    id: "profile-reyes",
    customer_email: "reyes.sample@example.com",
    customer_name: "Captain A. Reyes",
    phone: "(619) 555-0166",
    current_city: "Norfolk",
    current_state: "VA",
    destination_city: "San Diego",
    destination_state: "CA",
    preferred_zip_codes: "92106, 92107",
    relocation_date: "2027-01-05",
    move_type: "Rent",
    max_budget: 3000,
    bedrooms: 3,
    bathrooms: 2,
    property_type: "Any",
    min_sqft: 1400,
    has_pets: true,
    pet_details: "1 golden retriever",
    parking_requirements: "Two vehicles, driveway or garage",
    desired_neighborhoods: "Point Loma, Ocean Beach — within 25 minutes of the base",
    additional_preferences: "PCS orders with a hard report date. Short lease start preferred.",
    specialist_id: "specialist-priya",
    specialist_name: "Priya Raman",
    stage: "New profile",
    admin_notes: "Sample record for demonstration. PCS timeline — prioritize first response.",
  },
];

const WHITFIELD = { customer_email: "whitfield.sample@example.com", customer_name: "The Whitfield Family" };
const ALVAREZ = { customer_email: "alvarez.sample@example.com", customer_name: "Jordan Alvarez" };

const RECOMMENDATIONS = [
  {
    ...WHITFIELD,
    property_id: "property-1",
    specialist_name: "Maggie Ellison",
    note: "Matches the school and yard priorities, and the garage covers both cars. Lease start can flex to your February date.",
    status: "Saved",
    sent_date: "2026-12-16",
  },
  {
    ...WHITFIELD,
    property_id: "property-5",
    specialist_name: "Maggie Ellison",
    note: "A downtown option if you decide you want a shorter commute — two bedrooms, so tighter for a family of four.",
    status: "Recommended",
    sent_date: "2026-12-17",
  },
  {
    ...ALVAREZ,
    property_id: "property-2",
    specialist_name: "Daniel Okafor",
    note: "Ten minutes to the hospital district with a two-car garage. HOA covers the roof, which keeps ownership simple.",
    status: "Interested",
    sent_date: "2026-12-15",
  },
  {
    ...ALVAREZ,
    property_id: "property-6",
    specialist_name: "Daniel Okafor",
    note: "Over budget, but worth seeing for the basement suite and school pyramid. Kitchen will need work.",
    status: "Recommended",
    sent_date: "2026-12-18",
  },
];

const MESSAGES = [
  {
    ...WHITFIELD,
    sender_role: "Specialist",
    sender_name: "Maggie Ellison",
    body: "Hi Whitfields — I've started your Raleigh search. Two properties are in your dashboard now, both inside your ZIP list. Can you confirm whether a February 15 lease start is firm?",
    read: true,
  },
  {
    ...WHITFIELD,
    sender_role: "Customer",
    sender_name: "The Whitfield Family",
    body: "Thank you Maggie! The 15th is firm — our lease here ends the 20th. We'd love anything with a fenced yard.",
    read: false,
  },
  {
    ...ALVAREZ,
    sender_role: "Specialist",
    sender_name: "Daniel Okafor",
    body: "Jordan — the Ashbury townhome is the best fit I've found near the hospital. Want me to line up a showing for the first week of January?",
    read: false,
  },
];

const numbered = (prefix, records) =>
  records.map((record, index) => ({
    id: `${prefix}-${index + 1}`,
    ...record,
    ...stamp(`2026-12-20T10:0${index}:00.000Z`),
  }));

// Work items are dated around today, so the demo's calendar and task list always look current.
function daysFromNow(days, hour, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
}
const dayFromNow = (days) => localDay(daysFromNow(days, 12));

const work = () => ({
  Task: numbered("task", [
    { title: "Confirm lease start with landlord", due_date: dayFromNow(-1), priority: "High", status: "Open", profile_id: "profile-whitfield", specialist_id: "specialist-maggie" },
    { title: "Call Captain Reyes to introduce the team", due_date: dayFromNow(0), priority: "High", status: "Open", profile_id: "profile-reyes", specialist_id: "specialist-priya" },
    { title: "Get two moving quotes", due_date: dayFromNow(3), priority: "Normal", status: "Open", profile_id: "profile-whitfield" },
    { title: "Request HOA documents", details: "Ashbury Court townhome", due_date: dayFromNow(6), priority: "Normal", status: "Open", profile_id: "profile-alvarez", specialist_id: "specialist-daniel" },
    { title: "Refresh Raleigh rental research", priority: "Low", status: "Open" },
    { title: "Send welcome message", due_date: dayFromNow(-4), priority: "Normal", status: "Done", completed_at: daysFromNow(-4, 10).toISOString(), profile_id: "profile-alvarez" },
  ]),
  Appointment: numbered("appointment", [
    { title: "Intro call", kind: "Call", starts_at: daysFromNow(0, 15).toISOString(), duration_minutes: 30, status: "Scheduled", profile_id: "profile-reyes", specialist_id: "specialist-priya" },
    { title: "Video tour of Bellwood Drive", kind: "Video tour", starts_at: daysFromNow(2, 11, 30).toISOString(), duration_minutes: 45, status: "Scheduled", profile_id: "profile-whitfield", specialist_id: "specialist-maggie" },
    { title: "Ashbury Court showing", kind: "Home tour", starts_at: daysFromNow(5, 10).toISOString(), duration_minutes: 60, location: "880 Ashbury Court, Denver", status: "Scheduled", profile_id: "profile-alvarez", specialist_id: "specialist-daniel" },
  ]),
  Partner: numbered("partner", [
    { name: "Blue Ridge Movers (sample)", category: "Moving company", contact_name: "Tess Moran", phone: "(919) 555-0171", email: "quotes@example.com", service_area: "NC, SC, VA", preferred: true, notes: "Quotes within a day. Good with long-distance moves." },
    { name: "Front Range Lending (sample)", category: "Mortgage lender", contact_name: "Omar Reed", phone: "(720) 555-0102", service_area: "Colorado", preferred: false },
    { name: "Clearview Inspections (sample)", category: "Home inspector", phone: "(720) 555-0159", website: "https://example.com", service_area: "Denver metro", preferred: true },
  ]),
  ClientActivity: numbered("activity", [
    { profile_id: "profile-whitfield", kind: "Call", body: "Confirmed February 15 is firm. A fenced yard matters more than square footage.", author_name: "Haven & Key Admin" },
  ]),
  SavedReply: numbered("reply", [
    { title: "Welcome", body: "Hi {name}, welcome to Haven & Key. I have your relocation profile and I am starting your search now." },
  ]),
});

export function createSeed() {
  return {
    ContactMessage: [],
    ClientLink: [],
    Notification: [],
    Specialist: SPECIALISTS.map((s) => ({ photo_url: "", active: true, ...s, ...stamp("2026-12-20T08:00:00.000Z") })),
    Property: properties(),
    RelocationProfile: PROFILES.map((p, index) => ({
      ...p,
      profile_complete: true,
      ...stamp(`2026-12-20T09:3${index}:00.000Z`),
    })),
    Recommendation: numbered("recommendation", RECOMMENDATIONS),
    Message: numbered("message", MESSAGES),
    ...work(),
  };
}
