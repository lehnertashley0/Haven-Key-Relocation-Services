import { createFileRoute } from "@tanstack/react-router";
import {
  Home,
  KeyRound,
  Building2,
  Shield,
  Stethoscope,
  MapPinned,
  Truck,
  MessagesSquare,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import CtaBand from "@/components/site/CtaBand";
import { sampleProperties } from "@/lib/sampleProperties";

export const Route = createFileRoute("/_site/services")({
  head: () => ({
    meta: [
      { title: "Services — Haven & Key" },
      {
        name: "description",
        content:
          "Rental search, purchase concierge, corporate and military relocation support, area research and move coordination — all led by a dedicated specialist.",
      },
    ],
  }),
  component: ServicesPage,
});

const SERVICES = [
  {
    icon: KeyRound,
    title: "Rental search concierge",
    body: "A researched rental shortlist with verified availability, pet and parking details, and a specialist who makes the calls for you.",
  },
  {
    icon: Home,
    title: "Home purchase concierge",
    body: "Market orientation, curated homes, candid trade-off notes, and coordination with a licensed agent in your destination market.",
  },
  {
    icon: Building2,
    title: "Corporate relocation",
    body: "Support for employees transferring on a start date, with a consistent process your HR team can hand off and track.",
  },
  {
    icon: Shield,
    title: "Military & PCS support",
    body: "Short-notice timelines, school and commute context, and short-lease options where they exist near your installation.",
  },
  {
    icon: Stethoscope,
    title: "Healthcare & travel assignments",
    body: "Housing near the facility, furnished and short-term options, and parking requirements handled up front.",
  },
  {
    icon: MapPinned,
    title: "Area & neighborhood research",
    body: "Commute times, school boundaries, walkability, and the honest local context you cannot get from a listing photo.",
  },
  {
    icon: MessagesSquare,
    title: "One private thread",
    body: "Every question, recommendation and decision in one place, so nothing gets lost between emails and calls.",
  },
  {
    icon: Truck,
    title: "Move coordination",
    body: "The handoffs between lease or closing dates and the movers, tracked in your dashboard as your date approaches.",
  },
];

function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Research, recommendations and the coordination between them."
        description="Every engagement is led by one specialist. The services below are the pieces they draw on, depending on whether you are renting, buying, or moving a household on a deadline."
        image={sampleProperties[3].photo}
        imageAlt="Coastal home exterior"
      />

      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="border-t border-border pt-6">
              <Icon className="h-5 w-5 text-sage-deep" strokeWidth={1.6} />
              <h3 className="mt-5 font-heading text-[18px] leading-snug text-ink">{title}</h3>
              <p className="mt-2.5 text-[13px] leading-[1.75] text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-[24px] border border-border/70 bg-sand/60 px-7 py-10 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <p className="eyebrow">Service packages</p>
              <h2 className="mt-4 font-heading text-[26px] font-light leading-tight text-ink sm:text-[32px]">
                Packages and pricing are being finalized.
              </h2>
              <p className="mt-4 text-[13.5px] leading-[1.8] text-muted-foreground">
                We are preparing to launch and are shaping packages around how much research and
                assistance each client needs. When you start a profile, we will share the current
                options and the exact cost in writing before any work begins. Nothing is charged
                automatically.
              </p>
            </div>
            <ul className="space-y-3 self-center">
              {[
                "Profile and initial consultation are free",
                "Written scope and cost before work starts",
                "No automatic renewals or surprise charges",
                "Online payments will be introduced later",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 border-b border-border/70 pb-3 text-[13px] leading-relaxed text-ink/80 last:border-b-0"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-champagne" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Services"
        title="Tell us what your move requires."
        body="Rental, purchase, or a household on a deadline — the profile is where we start."
      />
    </>
  );
}