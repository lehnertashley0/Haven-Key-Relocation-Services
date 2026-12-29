import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import PropertyCard from "@/components/site/PropertyCard";
import CtaBand from "@/components/site/CtaBand";
import { sampleProperties } from "@/lib/sampleProperties";

export const Route = createFileRoute("/_site/find-a-home")({
  head: () => ({
    meta: [
      { title: "Find a Home to Buy — Haven & Key" },
      {
        name: "description",
        content:
          "Buying in a state you do not live in yet? We research the market, shortlist homes that fit, and coordinate with licensed local agents.",
      },
    ],
  }),
  component: FindHomePage,
});

const STAGES = [
  {
    title: "Market orientation",
    body: "Before a single home, we map the areas that fit your budget, commute and priorities so you are not guessing at neighborhoods.",
  },
  {
    title: "Curated search",
    body: "Your specialist researches active and coming-soon inventory and sends a shortlist with candid notes on value, condition and trade-offs.",
  },
  {
    title: "Local representation",
    body: "For showings, offers and negotiation we coordinate with a licensed real estate agent in the destination market.",
  },
  {
    title: "Move coordination",
    body: "Inspection timelines, closing dates and the moving pieces between them, tracked in your dashboard.",
  },
];

function FindHomePage() {
  const homes = sampleProperties.filter((p) => p.listing_type === "Buy");

  return (
    <>
      <PageHero
        eyebrow="Find a home to buy"
        title="Buying somewhere you have never lived."
        description="A purchase in a new state asks more of you than a saved search can answer. We research the market, explain the trade-offs honestly, and keep a licensed local agent beside you when it counts."
        image={sampleProperties[5].photo}
        imageAlt="Colonial home exterior"
      />

      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="eyebrow">The purchase concierge</p>
          <h2 className="mt-4 font-heading text-[30px] font-light leading-[1.14] text-ink sm:text-[38px]">
            Research first. Representation where it matters.
          </h2>
        </div>

        <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {STAGES.map((stage, i) => (
            <div key={stage.title} className="border-t border-ink/15 pt-6">
              <span className="font-heading text-[13px] text-champagne">0{i + 1}</span>
              <h3 className="mt-2 font-heading text-[20px] text-ink">{stage.title}</h3>
              <p className="mt-3 text-[13.5px] leading-[1.75] text-muted-foreground">{stage.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-border/70 bg-card p-7">
          <p className="text-[13px] leading-[1.8] text-ink/80">
            <span className="font-medium text-ink">A note on representation.</span> Haven &amp; Key
            is a relocation research and concierge service, not a brokerage. Where a licensed agent
            is required for showings, offers or negotiation, we work alongside one in your
            destination market and tell you exactly who is representing you.
          </p>
        </div>
      </section>

      <section className="border-y border-border/70 bg-sand/50">
        <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Sample cards</p>
              <h2 className="mt-3 font-heading text-[28px] font-light text-ink sm:text-[34px]">
                How a purchase recommendation looks
              </h2>
            </div>
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink"
            >
              Start my purchase profile
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {homes.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-[12px] leading-relaxed text-muted-foreground">
            Illustrative examples only — not available listings, and not an offer to sell.
          </p>
        </div>
      </section>

      <div className="pt-20 lg:pt-24">
        <CtaBand
          eyebrow="Purchases"
          title="Start with a market, not a mortgage."
          body="Tell us where you are considering and what you can spend. We will tell you honestly what that buys."
        />
      </div>
    </>
  );
}