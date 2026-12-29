import { Search, UserRound, Compass } from "lucide-react";

const PILLARS = [
  {
    icon: Search,
    title: "Research, not endless scrolling",
    body: "We search the markets, filter the noise, and hand you a short list that actually fits your budget, timeline and family.",
  },
  {
    icon: UserRound,
    title: "One specialist who knows your move",
    body: "A named relocation specialist owns your search from the first conversation to the keys — no call centers, no handoffs.",
  },
  {
    icon: Compass,
    title: "Guidance through every step",
    body: "Availability checks, neighborhood context, lease or offer coordination, and honest advice when a market does not match.",
  },
];

export default function Pillars() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
      <div className="max-w-2xl">
        <p className="eyebrow">Why Haven &amp; Key</p>
        <h2 className="mt-4 font-heading text-[32px] font-light leading-[1.12] text-ink sm:text-[40px]">
          A concierge, not a listing site.
        </h2>
        <p className="mt-5 text-[15px] leading-[1.8] text-muted-foreground">
          You are not handed a feed of listings. You get a dedicated relocation specialist who
          researches properties against your individual requirements, prepares personalized
          recommendations, and helps coordinate what comes next.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, body }, i) => (
          <div
            key={title}
            className="group rounded-2xl border border-border/70 bg-card p-7 transition-all hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-36px_rgba(38,36,31,0.5)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage/10 text-sage-deep">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
              </span>
              <span className="font-heading text-[13px] text-champagne">0{i + 1}</span>
            </div>
            <h3 className="mt-6 font-heading text-[19px] leading-snug text-ink">{title}</h3>
            <p className="mt-3 text-[13.5px] leading-[1.75] text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}