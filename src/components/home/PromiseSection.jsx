import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

const PROMISES = [
  "Every property we send is checked for availability before it reaches you.",
  "We only share photographs and details we have permission to use, with source attribution.",
  "Your profile and conversations stay private to you and your specialist.",
  "If a market does not match your budget, we say so early instead of wasting your time.",
];

export default function PromiseSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow">Our promise</p>
          <h2 className="mt-4 font-heading text-[32px] font-light leading-[1.12] text-ink sm:text-[40px]">
            Careful, honest work on a personal decision.
          </h2>
          <p className="mt-5 text-[15px] leading-[1.8] text-muted-foreground">
            A home search is not a transaction to be optimized. It is a family's next chapter. We
            keep the research rigorous and the advice candid.
          </p>
          <Link
            to="/about"
            className="group mt-8 inline-flex items-center gap-2 text-[13px] font-medium text-ink"
          >
            More about us
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="space-y-1">
          {PROMISES.map((promise) => (
            <li
              key={promise}
              className="flex items-start gap-4 border-b border-border/70 py-5 last:border-b-0"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage/12 text-sage-deep">
                <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
              </span>
              <p className="text-[14px] leading-[1.7] text-ink/85">{promise}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}