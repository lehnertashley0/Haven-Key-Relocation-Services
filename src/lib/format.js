export function money(value, listingType) {
  const n = Number(value || 0).toLocaleString("en-US");
  return listingType === "Rent" ? `$${n}/mo` : `$${n}`;
}

export function shortDate(value) {
  if (!value) return "—";
  // A bare date means that calendar day everywhere. Parsed as is it would be midnight UTC,
  // which is still the day before in the US.
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function relativeDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const diff = Date.now() - d.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return shortDate(value);
}

export function initials(name) {
  return (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function firstName(name) {
  return (name || "there").split(" ")[0];
}

export const STAGES = [
  "New profile",
  "In research",
  "Recommendations sent",
  "Touring",
  "Offer or application",
  "Closed",
];

export function stageProgress(stage) {
  const index = Math.max(0, STAGES.indexOf(stage || "New profile"));
  return Math.round(((index + 1) / STAGES.length) * 100);
}

export function budgetLabel(profile) {
  if (!profile?.max_budget) return "—";
  return profile.move_type === "Buy"
    ? `Up to $${Number(profile.max_budget).toLocaleString("en-US")}`
    : `Up to $${Number(profile.max_budget).toLocaleString("en-US")}/mo`;
}

/** The calendar day in the viewer's own time zone, as YYYY-MM-DD. */
export function localDay(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day, count) {
  const date = new Date(`${day}T12:00:00`);
  date.setDate(date.getDate() + count);
  return localDay(date);
}

export function timeOfDay(value) {
  return new Date(value).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** "Today", "Tomorrow", "Yesterday" or a short date, for a YYYY-MM-DD day. */
export function dayLabel(day) {
  const today = localDay();
  if (day === today) return "Today";
  if (day === addDays(today, 1)) return "Tomorrow";
  if (day === addDays(today, -1)) return "Yesterday";
  const date = new Date(`${day}T00:00:00`);
  const options = { weekday: "short", month: "short", day: "numeric" };
  // The year only matters when the day is months away.
  if (Math.abs(date - Date.now()) > 180 * 86400000) options.year = "numeric";
  return date.toLocaleDateString("en-US", options);
}

export function placeLabel(city, state) {
  return [city, state].filter(Boolean).join(", ");
}
