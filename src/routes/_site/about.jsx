import { createFileRoute } from "@tanstack/react-router";
import PageHero from "@/components/site/PageHero";
import CtaBand from "@/components/site/CtaBand";
import { heroImage } from "@/lib/sampleProperties";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About Us — Haven & Key" },
      {
        name: "description",
        content:
          "Haven & Key is an independent nationwide relocation and housing concierge, preparing to launch with a small team of dedicated relocation specialists.",
      },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  {
    title: "Candour over optimism",
    body: "If your budget does not buy what you are hoping for in a market, you will hear it early, with alternatives.",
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
        title="An independent concierge for one of life's biggest moves."
        description="Haven & Key is a new, independent relocation and housing concierge serving clients nationwide. We are preparing to launch with a small team of specialists and a deliberately human process."
        image={heroImage}
        imageAlt="Quiet interior with warm light"
      />

      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow">Why we exist</p>
            <h2 className="mt-4 font-heading text-[30px] font-light leading-[1.14] text-ink sm:text-[38px]">
              The hardest part of moving is not the boxes.
            </h2>
          </div>
          <div className="space-y-5 text-[14.5px] leading-[1.85] text-muted-foreground">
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

        <div className="mt-16 grid gap-x-10 gap-y-10 border-t border-border/70 pt-12 sm:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title}>
              <h3 className="font-heading text-[19px] text-ink">{value.title}</h3>
              <p className="mt-2.5 text-[13.5px] leading-[1.8] text-muted-foreground">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-ink text-ivory">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:grid-cols-3 lg:px-8">
          <div>
            <p className="font-heading text-[34px] font-light text-champagne">50</p>
            <p className="mt-2 text-[12px] uppercase tracking-[0.18em] text-ivory/60">
              States we serve
            </p>
          </div>
          <div>
            <p className="font-heading text-[34px] font-light text-champagne">1:1</p>
            <p className="mt-2 text-[12px] uppercase tracking-[0.18em] text-ivory/60">
              Specialist per client
            </p>
          </div>
          <div>
            <p className="font-heading text-[34px] font-light text-champagne">2026</p>
            <p className="mt-2 text-[12px] uppercase tracking-[0.18em] text-ivory/60">
              Launching with our first clients
            </p>
          </div>
        </div>
      </section>

      <div className="pt-20 lg:pt-24">
        <CtaBand
          eyebrow="Join us early"
          title="Be one of our first relocations."
          body="Early clients help shape the service. Start a profile and we will be in touch personally."
        />
      </div>
    </>
  );
}