import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import JourneyScene from "@/components/site/JourneyScene";
import { JOURNEY } from "@/lib/journey";

export default function Steps() {
  return (
    <section className="wrap py-24 lg:py-40">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h2 className="headline reveal max-w-[20ch] text-ink">You tell us the city. We do the legwork.</h2>
        <Link to="/how-it-works" className="link-line shrink-0 self-start text-ink md:self-auto">
          How it works
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ol className="mt-14 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:mt-20 lg:gap-y-24">
        {JOURNEY.map((step, i) => (
          <li key={step.id} className="reveal">
            <JourneyScene id={step.id} />
            <h3 className="mt-7 flex gap-3 font-heading text-[27px] font-light leading-snug text-ink">
              <span className="text-sage-deep">{i + 1}.</span>
              {step.title}
            </h3>
            <p className="mt-3 max-w-[54ch] text-[16px] leading-[1.7] text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
