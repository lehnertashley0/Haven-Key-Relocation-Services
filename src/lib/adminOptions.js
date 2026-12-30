// The fixed choices in the admin portal. The database only accepts these values
// (supabase/migrations), so change both together.

export const TASK_PRIORITIES = ["High", "Normal", "Low"];

export const APPOINTMENT_KINDS = [
  "Call", "Meeting", "Home tour", "Video tour", "Signing", "Move day", "Other",
];

export const APPOINTMENT_STATUSES = ["Scheduled", "Completed", "Cancelled"];

export const PARTNER_CATEGORIES = [
  "Moving company", "Real estate agent", "Property manager", "Mortgage lender", "Home inspector",
  "Title and escrow", "Insurance", "Storage", "Cleaning", "Utilities", "Temporary housing", "Other",
];

export const ACTIVITY_KINDS = ["Note", "Call", "Email", "Text", "Meeting"];

/** The usual steps of a move, due a number of days before (or after) the move date. */
export const MOVE_CHECKLIST = [
  { title: "Confirm budget, must-haves and move date", days: -60, priority: "High" },
  { title: "Send first property recommendations", days: -50, priority: "High" },
  { title: "Schedule home tours", days: -42 },
  { title: "Get quotes from two moving companies", days: -40 },
  { title: "Submit offer or rental application", days: -35, priority: "High" },
  { title: "Book the moving company", days: -28 },
  { title: "Arrange renters or homeowners insurance", days: -14 },
  { title: "Set up utilities and internet at the new home", days: -10 },
  { title: "Remind client to change their address", days: -7 },
  { title: "Confirm keys, access and arrival time", days: -2, priority: "High" },
  { title: "Check in after the move", days: 5 },
];

export const STARTER_REPLIES = [
  {
    title: "Welcome",
    body: "Hi {name}, welcome to Haven & Key. I have your relocation profile and I'm starting on your search. Is there anything that has changed since you filled it in?",
  },
  {
    title: "New homes added",
    body: "Hi {name}, I've added new homes to your dashboard. Take a look when you have a moment and mark the ones you like, so I can narrow things down.",
  },
  {
    title: "Set up a call",
    body: "Hi {name}, could we find 20 minutes to talk through your options? Send me a couple of times that suit you.",
  },
  {
    title: "Checking in",
    body: "Hi {name}, just checking in. Do you have any questions about the homes I sent, or anything you'd like me to look into?",
  },
];
