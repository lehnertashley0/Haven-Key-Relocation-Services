const TRUST = [
  { label: "Nationwide coverage", detail: "All 50 states" },
  { label: "One dedicated specialist", detail: "A named person, not a queue" },
  { label: "Verified availability", detail: "Checked before you tour" },
  { label: "Human research", detail: "Not an endless listing feed" },
];

export default function TrustBand() {
  return (
    <section className="border-y border-border/70 bg-sand/50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-5 py-10 lg:grid-cols-4 lg:px-8">
        {TRUST.map((item) => (
          <div key={item.label} className="lg:border-l lg:border-border/70 lg:pl-6 lg:first:border-l-0 lg:first:pl-0">
            <p className="font-heading text-[15px] text-ink">{item.label}</p>
            <p className="mt-1 text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}