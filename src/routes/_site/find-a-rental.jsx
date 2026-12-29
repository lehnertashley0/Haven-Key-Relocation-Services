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
        image={sampleProperties[0].photo}
        imageAlt="Rental home exterior"
      />

      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="eyebrow">What rental clients receive</p>
            <h2 className="mt-4 font-heading text-[30px] font-light leading-[1.14] text-ink sm:text-[36px]">
              Everything between "we're moving" and "we have keys."
            </h2>
            <p className="mt-5 text-[14.5px] leading-[1.8] text-muted-foreground">
              Rental searches move quickly and listings turn over constantly. We work in the order
              that actually helps: research first, then recommendations, then coordination.
            </p>
            <Link
              to="/register"
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[13px] font-medium text-ivory"
            >
              Start my rental profile
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-3 border-b border-border/70 pb-4">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" strokeWidth={2.2} />
                <span className="text-[13.5px] leading-[1.65] text-ink/85">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-8 border-t border-border/70 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((step, i) => (
            <div key={step.label}>
              <span className="font-heading text-[13px] text-champagne">0{i + 1}</span>
              <h3 className="mt-2 font-heading text-[17px] text-ink">{step.label}</h3>
              <p className="mt-2 text-[12.5px] leading-[1.7] text-muted-foreground">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-sand/50">
        <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Sample cards</p>
              <h2 className="mt-3 font-heading text-[28px] font-light text-ink sm:text-[34px]">
                How a recommendation looks
              </h2>
            </div>
            <p className="max-w-sm text-[12px] leading-relaxed text-muted-foreground">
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

      <div className="pt-20 lg:pt-24">
        <CtaBand
          eyebrow="Rentals"
          title="Let's build your rental shortlist."
          body="Create your account, complete the relocation profile, and your specialist starts researching."
        />
      </div>
    </>
  );
}