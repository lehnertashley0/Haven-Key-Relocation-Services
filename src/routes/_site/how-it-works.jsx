import { createFileRoute } from "@tanstack/react-router";
import PageHero from "@/components/site/PageHero";
import CtaBand from "@/components/site/CtaBand";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { heroImage } from "@/lib/sampleProperties";

export const Route = createFileRoute("/_site/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — Haven & Key" },
      {
        name: "description",
        content:
          "From relocation profile to keys in hand: how a Haven & Key specialist researches, recommends and coordinates your move.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const PHASES = [
  {
    title: "Create your account",
    lead: "Two minutes.",
    body: "Sign up, confirm your email, and you land in your private dashboard. Nothing is shared with anyone but your assigned specialist.",
  },
  {
    title: "Complete the relocation profile",
    lead: "Five minutes.",
    body: "Destination, relocation date, rent or buy, budget, bedrooms and bathrooms, property type, square footage, pets, parking, neighborhoods and anything else that matters. You can edit it any time.",
  },
  {
    title: "Get matched with a specialist",
    lead: "Within one business day.",
    body: "A named specialist is assigned to your search. They introduce themselves in your message thread and confirm the priorities before research begins.",
  },
  {
    title: "Research and recommendations",
    lead: "Ongoing.",
    body: "Your specialist researches the market, verifies availability, and publishes property cards to your dashboard with a note on why each one fits. You are notified as new cards arrive.",
  },
  {
    title: "Your decisions, tracked",
    lead: "At your pace.",
    body: "Save the ones you like, pass on the ones you do not, and ask questions in the thread. Your dashboard keeps a running record of your search progress.",
  },
  {
    title: "Coordinate the next steps",
    lead: "Until you are settled.",
    body: "Tour scheduling, application or offer questions, and the handoffs between them — all coordinated through your specialist.",
  },
];

const FAQ = [
  {
    q: "Do you charge for the initial profile?",
    a: "Creating an account and completing your relocation profile is free. Service packages and pricing are being finalized before launch, and we will always share the cost in writing before any work begins.",
  },
  {
    q: "Are you a real estate brokerage?",
    a: "No. We are an independent relocation research and concierge service. For purchases, showings, offers and negotiation we coordinate with a licensed real estate agent in your destination market.",
  },
  {
    q: "How do you choose the properties you recommend?",
    a: "Your specialist researches listings and available inventory against your profile, verifies availability, and adds a written note explaining the fit and the trade-offs. We only use photographs and details we have permission to share, with source attribution.",
  },
  {
    q: "How many properties will I receive?",
    a: "Enough to make a confident decision, not so many that you are back to scrolling. The count depends on your market and how specific your requirements are, and you can always ask for more research.",
  },
  {
    q: "Can you help with a PCS move on short notice?",
    a: "Yes. Tell us your report date in the profile and your specialist will prioritize accordingly, including month-to-month and short-lease options where they exist.",
  },
  {
    q: "Who can see my information?",
    a: "Your profile, saved properties and messages are visible only to you and the specialists assigned to your search, plus platform administrators who support the service.",
  },
];

function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="A clear process, and a person who owns it."
        description="Six phases from sign-up to settled. No mystery, no automated drip of listings you did not ask for."
        image={heroImage}
        imageAlt="Warm interior of a new home"
      />

      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
          {PHASES.map((phase, i) => (
            <div key={phase.title} className="flex gap-5">
              <span className="font-heading text-[26px] font-light leading-none text-champagne">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="border-l border-border/70 pl-5">
                <h3 className="font-heading text-[21px] text-ink">{phase.title}</h3>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-deep">
                  {phase.lead}
                </p>
                <p className="mt-3 text-[13.5px] leading-[1.8] text-muted-foreground">{phase.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-sand/50">
        <div className="mx-auto max-w-3xl px-5 py-20 lg:px-8 lg:py-24">
          <p className="eyebrow">Questions</p>
          <h2 className="mt-4 font-heading text-[30px] font-light text-ink sm:text-[36px]">
            Things people ask before starting
          </h2>
          <Accordion type="single" collapsible className="mt-10">
            {FAQ.map((item) => (
              <AccordionItem key={item.q} value={item.q} className="border-border/70">
                <AccordionTrigger className="text-left font-heading text-[16px] font-normal text-ink hover:no-underline">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-[13.5px] leading-[1.8] text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <div className="pt-20 lg:pt-24">
        <CtaBand
          eyebrow="Ready when you are"
          title="Start your relocation profile."
          body="The profile is the most useful thing you can give us. Everything after it gets easier."
        />
      </div>
    </>
  );
}