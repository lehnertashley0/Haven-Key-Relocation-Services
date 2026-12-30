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
        image="/images/denver-townhome.webp"
        imageAlt="Bright open kitchen with an island and wide windows"
      />

      <section className="wrap py-20 lg:py-32">
        <div className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="border-t border-ink/25 pt-6">
              <Icon className="h-5 w-5 text-sage-deep" strokeWidth={1.6} />
              <h3 className="mt-5 font-heading text-[23px] leading-snug text-ink">{title}</h3>
              <p className="mt-2.5 text-[16px] leading-[1.7] text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 bg-sand px-6 py-12 sm:px-12 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <h2 className="headline text-ink">
                Packages and pricing are being finalized.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.7] text-muted-foreground">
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
                  className="flex items-start gap-3 border-b border-ink/20 pb-3 text-[16px] leading-[1.6] text-ink/80 last:border-b-0"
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
        image="/images/fairfax-colonial.webp"
        title="Tell us what your move requires."
        body="Rental, purchase, or a household on a deadline — the profile is where we start."
      />
    </>
  );
}