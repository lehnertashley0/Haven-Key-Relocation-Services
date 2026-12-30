// What a visitor typed into the "Where are you moving?" bar, carried through sign-up into the
// relocation profile. It stays in this browser tab and is gone when the tab closes.
const KEY = "haven-key-move";

export function saveMoveHint({ place, homeType }) {
  const [city, ...rest] = place.split(",");
  try {
    window.sessionStorage.setItem(
      KEY,
      JSON.stringify({
        city: city.trim(),
        state: rest.join(",").trim(),
        propertyType: homeType === "House" ? "Single-family home" : "Apartment",
      }),
    );
  } catch {
    // Storage is blocked: the visitor just fills the profile in by hand.
  }
}

export function readMoveHint() {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function clearMoveHint() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was stored.
  }
}
