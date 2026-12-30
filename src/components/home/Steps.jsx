import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const STEPS = [
  {
    art: "/art/step-profile.svg",
    title: "Tell us about your move",
    body: "A short profile covering your destination, timeline, budget, bedrooms, pets and parking: the details that decide whether a home actually works for you.",
  },
  {
    art: "/art/step-research.svg",
    title: "Your specialist does the research",
    body: "They work your destination market directly, checking availability, weighing neighborhoods and commute, and testing each option against your requirements.",
  },
  {
    art: "/art/step-review.svg",
    title: "Review your recommendations",
    body: "Your shortlist arrives in a private dashboard, each property with a specialist's note explaining why it fits and what to watch for.",
  },
];

export default function Steps() {
  return (
    <section className="wrap py-24 lg:py-40">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h2 className="headline reveal max-w-[18ch] text-ink">
          Three steps from first question to keys.
        </h2>
        <Link to="/how-it-works" className="link-line shrink-0 self-start text-ink md:self-auto">
          The full process
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ol className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:mt-20">
        {STEPS.map((step, i) => (
          <li key={step.title} className="reveal">
            <img src={step.art} alt="" width="480" height="300" loading="lazy" className="h-auto w-full" />
            <h3 className="mt-7 flex gap-3 font-heading text-[23px] leading-snug text-ink">
              <span className="text-sage-deep">{i + 1}.</span>
              {step.title}
            </h3>
            <p className="mt-3 text-[16px] leading-[1.7] text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
