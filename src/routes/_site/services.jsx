import { createFileRoute } from "@tanstack/react-router";
import {
  Home,
  Briefcase,
  CalendarCheck,
  Building2,
  Shield,
  Stethoscope,
  MapPinned,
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
          "Apartment and rental home search, tour booking, corporate and military relocation support, area research and move coordination — all led by a dedicated specialist.",
      },
    ],
  }),
  component: ServicesPage,
});

const SERVICES = [
  {
    icon: Building2,
    title: "Apartment search",
    body: "We go through the communities and buildings in your new city and send you the ones that fit, with availability checked.",
  },
  {
    icon: Home,
    title: "Rental home search",
    body: "Houses and townhomes for rent take more digging. We do it, and tell you early if your budget is tight for the area.",
  },
  {
    icon: CalendarCheck,
    title: "Tour booking",
    body: "We contact the property and set up your visit, in person or virtual, around the times you're free.",
  },
  {
    icon: Briefcase,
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
];

function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="The search, the calls and the tours, handled."
        description="Every engagement is led by one specialist. The services below are the pieces they draw on, depending on where you are going and how fast you have to get there."
        image="/images/apartments-modern.webp"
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
                "You see the full cost in writing, then pay to start the search",
                "No automatic renewals or surprise charges",
                "Your homes appear once your specialist shares them with you",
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
        image="/images/apartments-balconies.webp"
        title="Tell us what your move requires."
        body="An apartment, a house, or a whole household on a deadline. Your profile is where we start."
      />
    </>
  );
}