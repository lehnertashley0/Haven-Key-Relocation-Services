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