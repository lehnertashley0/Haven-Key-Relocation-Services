const BENEFITS = [
  {
    title: "Your evenings, back",
    body: "Instead of juggling seven browser tabs and stale listings, you review a short set of options chosen for your move.",
  },
  {
    title: "Requirements, not algorithms",
    body: "Your specialist weighs what a filter cannot: commute, schools, pet policies, parking, lease terms and how the block actually feels.",
  },
  {
    title: "Checked before it reaches you",
    body: "Availability is confirmed with the source first, so the homes you see are ones you could still act on.",
  },
  {
    title: "One person to ask",
    body: "Tours, applications, lease questions and timelines are handled with someone who already knows your file.",
  },
];

export default function SpecialistValue() {
  return (
    <section className="grid bg-sand lg:grid-cols-2">
      <div className="relative min-h-[60svh] overflow-hidden lg:min-h-full">
        <img
          src="/images/apartment-kitchen.webp"
          alt="Bright open kitchen with an island and wide windows"
          width="1264"
          height="848"
          loading="lazy"
          className="drift absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="px-5 py-20 sm:px-8 lg:px-16 lg:py-32 xl:px-24">
        <h2 className="headline text-ink">The hours you would spend searching, given back to you.</h2>
        <dl className="mt-12">
          {BENEFITS.map(({ title, body }) => (
            <div key={title} className="border-t border-ink/20 py-6 last:pb-0">
              <dt className="font-heading text-[21px] leading-snug text-ink">{title}</dt>
              <dd className="mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-ink/70">{body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
