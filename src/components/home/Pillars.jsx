const PILLARS = [
  {
    title: "Research, not endless scrolling",
    body: "We search the markets, filter the noise, and hand you a short list that actually fits your budget, timeline and family.",
  },
  {
    title: "One specialist who knows your move",
    body: "A named relocation specialist owns your search from the first conversation to the keys. No call centers, no handoffs.",
  },
  {
    title: "Guidance through every step",
    body: "Availability checks, neighborhood context, lease or offer coordination, and honest advice when a market does not match.",
  },
];

export default function Pillars() {
  return (
    <section className="wrap py-24 lg:py-40">
      <h2 className="headline reveal max-w-[24ch] text-ink">
        Not another listing site. A person who does the searching, in all 50 states.
      </h2>
      <div className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-3 lg:mt-24">
        {PILLARS.map(({ title, body }) => (
          <div key={title} className="reveal border-t border-ink/25 pt-6">
            <h3 className="font-heading text-[23px] leading-snug text-ink">{title}</h3>
            <p className="mt-3 text-[16px] leading-[1.7] text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
