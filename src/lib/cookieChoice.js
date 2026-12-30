import { useSyncExternalStore } from "react";

/**
 * The visitor's answer about optional visitor statistics, kept in their own browser.
 * Anything optional must check statisticsAllowed() before it loads or sends.
 */
const KEY = "haven-key-cookie-choice";
const ASK_AGAIN_AFTER_MS = 365 * 24 * 60 * 60 * 1000;

const listeners = new Set();
// Used when the browser blocks storage, so the answer still holds until the page is closed.
let unsaved = null;

function savedChoice() {
  if (unsaved) return unsaved;
  try {
    const { choice, savedAt } = JSON.parse(window.localStorage.getItem(KEY)) ?? {};
    const isCurrent = Date.now() - savedAt < ASK_AGAIN_AFTER_MS;
    return isCurrent && (choice === "accepted" || choice === "declined") ? choice : null;
  } catch {
    return null;
  }
}

/** "accepted", "declined", or "unasked". A Global Privacy Control signal counts as a no. */
function currentChoice() {
  return savedChoice() ?? (navigator.globalPrivacyControl ? "declined" : "unasked");
}

export const statisticsAllowed = () => currentChoice() === "accepted";

export function saveCookieChoice(choice) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ choice, savedAt: Date.now() }));
    unsaved = null;
  } catch {
    unsaved = choice;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  // Follows an answer given in another tab.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The choice, or null while the server renders and the browser has not been read yet. */
export function useCookieChoice() {
  return useSyncExternalStore(subscribe, currentChoice, () => null);
}
