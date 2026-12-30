import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const PROMISES = [
  "Every property we send is checked for availability before it reaches you.",
  "We only share photographs and details we have permission to use, with source attribution.",
  "Your profile and conversations stay private to you and your specialist.",
  "If a market does not match your budget, we say so early instead of wasting your time.",
];

export default function PromiseSection() {
  return (
    <section className="bg-sage-deep text-ivory">
      <div className="wrap grid gap-14 py-24 lg:grid-cols-2 lg:gap-24 lg:py-36">
        <div>
          <h2 className="headline">Careful, honest work on a personal decision.</h2>
          <p className="prose-lg mt-7 max-w-[48ch] text-ivory/80">
            A home search is a family's next chapter. We keep the research rigorous and the advice
            candid.
          </p>
          <Link to="/about" className="link-line mt-9">
            More about us
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul>
          {PROMISES.map((promise) => (
            <li
              key={promise}
              className="reveal border-t border-ivory/30 py-6 font-heading text-[21px] font-light leading-[1.45] last:border-b"
            >
              {promise}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
