import { createFileRoute } from "@tanstack/react-router";
import JourneyScene from "@/components/site/JourneyScene";
import PageHero from "@/components/site/PageHero";
import CtaBand from "@/components/site/CtaBand";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { JOURNEY } from "@/lib/journey";
import { SERVICE_AREA } from "@/lib/serviceArea";

export const Route = createFileRoute("/_site/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — Haven & Key" },
      {
        name: "description",
        content:
          "Tell us what you need, we search and book your tours, then you apply and get your keys. How Haven & Key works, step by step.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const FAQ = [
  {
    q: "Do you charge for the initial profile?",
    a: "Creating an account and completing your relocation profile is free. Service packages and pricing are being finalized before launch, and we will always share the cost in writing before any work begins.",
  },
  {
    q: "Which states do you search in?",
    a: `${SERVICE_AREA}. You can be moving from anywhere. If you're headed to another state, send us a note through the contact page and we'll let you know if we open there.`,
  },
  {
    q: "Why only those states?",
    a: "Every state sets its own rules for paid help finding a rental, and many require a real estate license for it. We don't hold one, so we only take on searches in states where this work doesn't call for it.",
  },
  {
    q: "Are you a real estate brokerage?",
    a: "No, and we are not licensed real estate agents. We search for rentals, book tours and help you get the application. The property or its leasing office handles the approval and the lease directly with you.",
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
        title="You tell us the city. We do the legwork."
        description="Four steps, one person, and no automated drip of listings you did not ask for."
        image="/images/apartments-courtyard.webp"
        imageAlt="Brick apartment building around a planted courtyard"
      />

      <section className="wrap py-20 lg:py-32">
        <ol className="space-y-20 lg:space-y-32">
          {JOURNEY.map((step, i) => (
            <li key={step.id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
              <JourneyScene id={step.id} className={i % 2 ? "lg:order-2" : ""} />
              <div>
                <h2 className="headline text-ink">
                  <span className="text-sage-deep">{i + 1}.</span> {step.title}
                </h2>
                <p className="prose-lg mt-6 max-w-[52ch] text-ink/85">{step.body}</p>
                <p className="mt-4 max-w-[56ch] text-[16px] leading-[1.7] text-muted-foreground">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-sand/70">
        <div className="wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.3fr] lg:gap-20 lg:py-32">
          <h2 className="headline text-ink">
            Things people ask before starting
          </h2>
          <Accordion type="single" collapsible className="lg:-mt-4">
            {FAQ.map((item) => (
              <AccordionItem key={item.q} value={item.q} className="border-ink/20">
                <AccordionTrigger className="text-left font-heading text-[20px] font-normal text-ink hover:no-underline">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-[16px] leading-[1.7] text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <CtaBand
        image="/images/townhomes-row.webp"
        title="Start your relocation profile."
        body="The profile is the most useful thing you can give us. Everything after it gets easier."
      />
    </>
  );
}