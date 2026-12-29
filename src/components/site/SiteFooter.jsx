import { Link } from "@tanstack/react-router";
import BrandMark from "@/components/site/BrandMark";
import { LEGAL_LINKS } from "@/lib/legal";

const EXPLORE = [
  { label: "Find a Rental", to: "/find-a-rental" },
  { label: "Find a Home to Buy", to: "/find-a-home" },
  { label: "How It Works", to: "/how-it-works" },
  { label: "Services", to: "/services" },
];

const COMPANY = [
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Client Login", to: "/login" },
  { label: "Create Account", to: "/register" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-sand/60">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <BrandMark />
            <p className="mt-6 max-w-xs text-[13.5px] leading-relaxed text-muted-foreground">
              A nationwide relocation and housing concierge. We research the market, vet the
              options, and stay with you through the move — rentals and home purchases alike.
            </p>
            <p className="mt-6 text-[12px] uppercase tracking-[0.18em] text-sage-deep">
              Serving all 50 states
            </p>
          </div>

          <div>
            <p className="eyebrow">Explore</p>
            <ul className="mt-5 space-y-3">
              {EXPLORE.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[13.5px] text-muted-foreground transition-colors hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">Company</p>
            <ul className="mt-5 space-y-3">
              {COMPANY.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[13.5px] text-muted-foreground transition-colors hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <nav aria-label="Legal" className="mt-14 flex flex-wrap gap-x-6 gap-y-3">
          {LEGAL_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-[12.5px] text-muted-foreground transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-6 flex flex-col gap-3 border-t border-border/70 pt-6 text-[11.5px] text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Haven &amp; Key. All rights reserved.</p>
          <p className="max-w-md md:text-right">
            Property imagery shown on this site is illustrative. Listing details are shared only
            with the permissions of their sources.
          </p>
        </div>
      </div>
    </footer>
  );
}