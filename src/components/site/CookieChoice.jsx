import { Link } from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { Button } from "@/components/ui/button";
import { saveCookieChoice, statisticsAllowed, useCookieChoice } from "@/lib/cookieChoice";

// Pages whose address can hold a client's details or a one-time code are never counted.
const PRIVATE_PAGES = /^\/(admin|dashboard|homes|login|register|forgot-password|reset-password)(\/|$)/;

// Runs before every page view is sent, so a withdrawn choice takes effect at once.
function onlyPublicPages(event) {
  const url = new URL(event.url);
  if (!statisticsAllowed() || PRIVATE_PAGES.test(url.pathname)) return null;
  return { ...event, url: url.origin + url.pathname };
}

export function CookieButtons() {
  // Both answers look the same on purpose: neither is nudged.
  return (
    <div className="flex shrink-0 gap-3">
      {[
        ["Decline", "declined"],
        ["Accept", "accepted"],
      ].map(([label, choice]) => (
        <Button
          key={choice}
          type="button"
          variant="outline"
          onClick={() => saveCookieChoice(choice)}
          className="h-10 flex-1 rounded-full border-ink/30 bg-card px-6 text-[13px] font-medium text-ink hover:bg-sand hover:text-ink sm:flex-none"
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

/** Asks once, and loads visitor statistics only after a yes. */
export default function CookieChoice() {
  const choice = useCookieChoice();
  if (choice === "accepted") return <Analytics beforeSend={onlyPublicPages} />;
  if (choice !== "unasked") return null;

  return (
    <section
      aria-label="Cookie choice"
      className="sticky bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_32px_-20px_rgba(38,36,31,0.35)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8 lg:px-8">
        <p className="text-[13px] leading-relaxed text-ink/80">
          May we count your visit to see which pages help people? Essential storage stays on either
          way.{" "}
          <Link to="/cookies" className="font-medium text-ink underline underline-offset-4">
            Cookie Policy
          </Link>
        </p>
        <CookieButtons />
      </div>
    </section>
  );
}
