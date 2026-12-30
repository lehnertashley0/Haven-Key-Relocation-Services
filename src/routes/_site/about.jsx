import { createFileRoute } from "@tanstack/react-router";
import PageHero from "@/components/site/PageHero";
import CtaBand from "@/components/site/CtaBand";
import { SERVICE_AREA, SERVICE_STATES } from "@/lib/serviceArea";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About Us — Haven & Key" },
      {
        name: "description",
        content:
          `Haven & Key is an independent rental search and relocation service for moves to ${SERVICE_AREA}, preparing to launch with a small team of dedicated relocation specialists.`,
      },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  {
    title: "Candour over optimism",
    body: "If your budget does not cover what you are hoping for in a market, you will hear it early, with alternatives.",
  },
  {
    title: "One person, accountable",
    body: "Every client has a named specialist. Not a ticket number, not a rotating queue.",
  },
  {
    title: "Permission before publication",
    body: "We share property details and photographs only where we have the right to, and we credit the source.",
  },
  {
    title: "Privacy as a default",
    body: "Relocation profiles and conversations are private to the client and their specialist.",
  },
];

function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="An independent team for one of life's biggest moves."
        description={`Haven & Key is a new, independent rental search and relocation service for people moving to ${SERVICE_AREA}. We are preparing to launch with a small team of specialists and a deliberately human process.`}
        image="/images/apartment-living.webp"
        imageAlt="Sunlit living room in a newly found home"
      />

      <section className="wrap py-20 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <h2 className="headline text-ink">
              The hardest part of moving is not the boxes.
            </h2>
          </div>
          <div className="space-y-5 text-[16px] leading-[1.7] text-muted-foreground">
            <p>
              It is choosing a neighborhood you have never walked, from a city you have visited
              twice, while a start date or a report date closes in. The tools available today give
              you millions of listings and almost no judgement.
            </p>
            <p>
              We built Haven &amp; Key around the opposite idea: a small, accountable team that does
              the research for you, tells you what it would choose and why, and stays in the
              conversation until you are settled.
            </p>
            <p>
              We are an independent company, currently preparing to launch. That means early clients
              work directly with the people who designed the service — and shape how it grows.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-x-10 gap-y-10 border-t border-ink/20 pt-12 sm:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title}>
              <h3 className="font-heading text-[23px] text-ink">{value.title}</h3>
              <p className="mt-2.5 text-[16px] leading-[1.7] text-muted-foreground">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <img
        src="/images/apartment-kitchen.webp"
        alt="Bright apartment kitchen with a breakfast bar"
        loading="lazy"
        className="aspect-[4/3] w-full object-cover sm:aspect-[21/10]"
      />

      <section className="bg-night text-ivory">
        <div className="wrap grid gap-12 py-20 sm:grid-cols-3 lg:py-28">
          <div>
            <p className="font-heading text-[clamp(3rem,6vw,5.5rem)] font-light leading-none">{SERVICE_STATES.length}</p>
            <p className="mt-4 text-[16px] text-ivory/75">
              States we serve: {SERVICE_AREA}
            </p>
          </div>
          <div>
            <p className="font-heading text-[clamp(3rem,6vw,5.5rem)] font-light leading-none">1:1</p>
            <p className="mt-4 text-[16px] text-ivory/75">
              Specialist per client
            </p>
          </div>
          <div>
            <p className="font-heading text-[clamp(3rem,6vw,5.5rem)] font-light leading-none">2026</p>
            <p className="mt-4 text-[16px] text-ivory/75">
              Launching with our first clients
            </p>
          </div>
        </div>
      </section>

      <CtaBand
        image="/images/townhomes-row.webp"
        title="Be one of our first relocations."
        body="Early clients help shape the service. Start a profile and we will be in touch personally."
      />
    </>
  );
}