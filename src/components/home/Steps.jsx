import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const STEPS = [
  {
    art: "/art/step-profile.svg",
    title: "Tell us about your move",
    body: "A short profile covering your destination, timeline, budget, bedrooms, pets and parking — the details that decide whether a home actually works for you.",
  },
  {
    art: "/art/step-research.svg",
    title: "Your specialist researches suitable properties",
    body: "A dedicated relocation specialist works your destination market directly: checking availability, weighing neighborhoods and commute, and testing each option against your requirements.",
  },
  {
    art: "/art/step-review.svg",
    title: "Review your recommendations",
    body: "Your personalized shortlist arrives in a private dashboard, each property with a specialist's note explaining why it fits and what to watch for.",
  },
];

export default function Steps() {
  return (
    <section className="border-y border-border/70 bg-sand/50">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-4 font-heading text-[32px] font-light leading-[1.12] text-ink sm:text-[40px]">
              Three steps from first question to keys.
            </h2>
          </div>
          <Link
            to="/how-it-works"
            className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink"
          >
            The full process
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-14 grid gap-x-8 gap-y-10 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="border-t border-ink/15 pt-6">
              <img
                src={step.art}
                alt=""
                width="480"
                height="300"
                loading="lazy"
                className="mb-6 h-auto w-full rounded-2xl border border-border/70"
              />
              <span className="font-heading text-[13px] tracking-[0.1em] text-champagne">
                Step {i + 1}
              </span>
              <h3 className="mt-3 font-heading text-[18px] leading-snug text-ink">{step.title}</h3>
              <p className="mt-2.5 text-[13px] leading-[1.75] text-muted-foreground">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}