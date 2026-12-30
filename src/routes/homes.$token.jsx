import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { db } from "@/api/client";
import LoadingBlock from "@/components/app/LoadingBlock";
import BrandMark from "@/components/site/BrandMark";
import useAsync from "@/hooks/useAsync";
import { money, placeLabel, shortDate } from "@/lib/format";

export const Route = createFileRoute("/homes/$token")({
  // The link is private: keep it out of search engines and out of what other sites are told.
  head: () => ({
    meta: [
      { title: "Your homes | Haven & Key" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: SharedHomes,
});

function SharedHomes() {
  const { token } = Route.useParams();
  const { data, loading, error } = useAsync(() => db.sharedHomes(token), [token]);

  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-border/70 bg-card">
        <div className="mx-auto max-w-4xl px-5 py-5">
          <BrandMark />
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        {loading ? (
          <LoadingBlock rows={3} />
        ) : error ? (
          <Notice title="This page could not load">Check your connection and refresh the page.</Notice>
        ) : !data ? (
          <Notice title="This link no longer works">
            Ask your Haven &amp; Key specialist for a new one, or write to support@havenrelocation.com.
          </Notice>
        ) : (
          <>
            <h1 className="font-heading text-[34px] font-light leading-tight text-ink sm:text-[42px]">Homes picked for you</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              {data.length
                ? "Tell us which ones you like and we will arrange the next step. Rent and availability can change until you apply."
                : "Nothing here yet. Your specialist will add homes as they find them, so keep this link."}
            </p>
            <ul className="mt-9 space-y-5">
              {data.map((home) => <Home key={home.id} home={home} />)}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}

const Notice = ({ title, children }) => (
  <div className="py-16 text-center">
    <h1 className="font-heading text-[28px] font-light text-ink">{title}</h1>
    <p className="mt-3 text-[15px] text-muted-foreground">{children}</p>
  </div>
);

function Home({ home }) {
  const place = [home.address !== home.title && home.address, placeLabel(home.city, home.state)]
    .filter(Boolean).join(", ");
  const facts = [
    home.bedrooms === 0 ? "Studio" : home.bedrooms && `${home.bedrooms} bed`,
    home.bathrooms && `${home.bathrooms} bath`,
    home.sqft && `${Number(home.sqft).toLocaleString("en-US")} sq ft`,
    home.property_type,
  ].filter(Boolean);
  const link = /^https?:\/\//i.test(home.external_url || "") && home.external_url;

  return (
    <li className="rounded-2xl border border-border/70 bg-card p-6 sm:p-7">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h2 className="font-heading text-[22px] leading-snug text-ink">{home.title}</h2>
        <p className="shrink-0 font-heading text-[20px] text-ink">{money(home.price, home.listing_type)}</p>
      </div>
      <p className="mt-1 text-[14px] text-muted-foreground">{place} {home.zip}</p>
      <p className="mt-3 text-[14px] text-ink">{facts.join(" · ")}</p>
      {home.note && (
        <p className="mt-4 whitespace-pre-line rounded-xl bg-sand/60 px-4 py-3 text-[14px] leading-relaxed text-ink/80">{home.note}</p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-[14px] font-medium text-ivory"
          >
            See photos on {home.listing_source || "the listing"} <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
        {home.availability_verified_date && (
          <span className="text-[13px] text-muted-foreground">
            Availability checked {shortDate(home.availability_verified_date)}
          </span>
        )}
      </div>
    </li>
  );
}
