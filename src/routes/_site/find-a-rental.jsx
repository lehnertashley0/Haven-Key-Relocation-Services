import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import PropertyCard from "@/components/site/PropertyCard";
import CtaBand from "@/components/site/CtaBand";
import { sampleProperties } from "@/lib/sampleProperties";

export const Route = createFileRoute("/_site/find-a-rental")({
  head: () => ({
    meta: [
      { title: "Find a Rental — Haven & Key" },
      {
        name: "description",
        content:
          "Skip the endless listing feeds. We research rental markets nationwide, verify availability, and hand you a shortlist that fits your budget and family.",
      },
    ],
  }),
  component: FindRentalPage,
});

const INCLUDED = [
  "A dedicated rental specialist for your destination market",
  "Availability checked before a property reaches your shortlist",
  "Neighborhood context: commute, schools, parking, pet policies",
  "Notes on every recommendation explaining why it fits your profile",
  "One private thread for questions, saves and next steps",
];

const TIMELINE = [
  { label: "Profile", detail: "Destination, budget, bedrooms, pets, parking, must-haves." },
  { label: "Research", detail: "Your specialist builds a vetted shortlist, not a data dump." },
  { label: "Review", detail: "Save, pass or ask questions on each property card." },
  { label: "Coordinate", detail: "Tour scheduling, application questions, lease details." },
];

function FindRentalPage() {
  const rentals = sampleProperties.filter((p) => p.listing_type === "Rent");

  return (
    <>
      <PageHero
        eyebrow="Find a rental"
        title="A rental shortlist, researched in the city you are moving to."
        description="You should not have to learn a new city's rental market from scratch while packing a house. Tell us what you need and your specialist does the searching, the calling and the filtering."
        image={sampleProperties[4].photo}
        imageAlt="Living room with a city skyline at dusk"
      />

      <section className="wrap py-20 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <h2 className="headline text-ink">
              Everything between "we're moving" and "we have keys."
            </h2>
            <p className="mt-5 text-[16px] leading-[1.7] text-muted-foreground">
              Rental searches move quickly and listings turn over constantly. We work in the order
              that actually helps: research first, then recommendations, then coordination.
            </p>
            <Link
              to="/register"
              className="btn btn-ink mt-9"
            >
              Start my rental profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ul className="grid content-start gap-x-8 gap-y-4 sm:grid-cols-2">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-3 border-b border-ink/20 pb-4">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" strokeWidth={2.2} />
                <span className="text-[16px] leading-[1.7] text-ink/85">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-8 border-t border-ink/20 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((step, i) => (
            <div key={step.label}>
              <span className="font-heading text-[17px] text-sage-deep">0{i + 1}</span>
              <h3 className="mt-2 font-heading text-[23px] text-ink">{step.label}</h3>
              <p className="mt-2 text-[16px] leading-[1.7] text-muted-foreground">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-sand/70">
        <div className="wrap py-20 lg:py-32">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="headline text-ink">
                How a recommendation looks
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-[1.65] text-muted-foreground">
              Illustrative examples only — not available listings. Real recommendations appear in
              your private dashboard.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rentals.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        image="/images/hero-living-room.webp"
        title="Let's build your rental shortlist."
        body="Create your account, complete the relocation profile, and your specialist starts researching."
      />
    </>
  );
}