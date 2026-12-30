import { Link } from "@tanstack/react-router";
import BrandMark from "@/components/site/BrandMark";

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
    <footer className="bg-night text-ivory [&_.text-sage-deep]:text-ivory">
      <div className="wrap py-20 lg:py-24">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <BrandMark tone="light" />
            <p className="mt-7 max-w-[40ch] text-[16px] leading-[1.7] text-ivory/75">
              A nationwide relocation and housing concierge. We research the market, vet the
              options, and stay with you through the move — rentals and home purchases alike.
            </p>
            <p className="mt-6 text-[15px] text-champagne">
              Serving all 50 states
            </p>
          </div>

          <div>
            <h2 className="font-heading text-[19px]">Explore</h2>
            <ul className="mt-5 space-y-3">
              {EXPLORE.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[16px] text-ivory/75 transition-colors hover:text-ivory"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-[19px]">Company</h2>
            <ul className="mt-5 space-y-3">
              {COMPANY.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[16px] text-ivory/75 transition-colors hover:text-ivory"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/20 pt-7 text-[14px] text-ivory/70 md:flex-row md:items-center md:justify-between">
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