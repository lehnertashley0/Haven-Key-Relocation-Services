// The states Haven & Key searches in: the ones where helping someone find a residential rental for
// a fee does not take a real estate license. Checked 2026-12-29 against each state's license law.
// Check the law before adding a state here; the whole public site and the profile read this list.
export const SERVICE_STATES = [
  { code: "ID", name: "Idaho", cities: "Boise, Meridian, Coeur d'Alene, Mountain Home" },
  { code: "KS", name: "Kansas", cities: "Wichita, Overland Park, Topeka, Manhattan" },
  { code: "ME", name: "Maine", cities: "Portland, Bangor, Lewiston, Augusta" },
  { code: "VT", name: "Vermont", cities: "Burlington, Montpelier, Rutland, Essex" },
];

const names = SERVICE_STATES.map((state) => state.name);

/** "Idaho, Kansas, Maine and Vermont" */
export const SERVICE_AREA = `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** The two-letter code for a state we serve, from a code or a full name. Empty for any other. */
export function serviceStateCode(value) {
  const text = String(value || "").trim().toLowerCase();
  const match = SERVICE_STATES.find(
    (state) => state.code.toLowerCase() === text || state.name.toLowerCase() === text,
  );
  return match?.code ?? "";
}
