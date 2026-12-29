import { Image } from "@/components/ui/image";
import { Clock, ListChecks, ShieldCheck, PhoneCall } from "lucide-react";

const BENEFITS = [
  {
    icon: Clock,
    title: "Your evenings, back",
    body: "Instead of juggling seven browser tabs and stale listings, you review a short set of options chosen for your move.",
  },
  {
    icon: ListChecks,
    title: "Requirements, not algorithms",
    body: "Your specialist weighs what a filter cannot: commute, schools, pet policies, parking, lease terms and how the block actually feels.",
  },
  {
    icon: ShieldCheck,
    title: "Checked before it reaches you",
    body: "Availability is confirmed with the source first, so the homes you see are ones you could still act on.",
  },
  {
    icon: PhoneCall,
    title: "One person to ask",
    body: "Tours, applications, lease questions and timelines are handled with someone who already knows your file.",
  },
];

export default function SpecialistValue() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
      <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <div>
          <p className="eyebrow">The difference</p>
          <h2 className="mt-4 font-heading text-[32px] font-light leading-[1.12] text-ink sm:text-[40px]">
            The hours you would spend searching, given back to you.
          </h2>
          <p className="mt-5 text-[15px] leading-[1.8] text-muted-foreground">
            Property websites are built to keep you browsing. A relocation specialist is built to
            finish the search: one person who learns your requirements, works the market directly,
            and brings you the handful of homes worth your attention.
          </p>
          <Image
            src="/images/denver-townhome.webp"
            alt="Bright open kitchen with an island and wide windows"
            width="1264"
            height="848"
            loading="lazy"
            className="mt-9 h-auto w-full rounded-2xl border border-border/70"
          />
        </div>

        <ul className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card">
          {BENEFITS.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="flex flex-1 items-start gap-4 border-b border-border/70 px-6 py-5 last:border-b-0 lg:items-center"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/12 text-sage-deep">
                <Icon className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <div>
                <h3 className="font-heading text-[17px] leading-snug text-ink">{title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.75] text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}