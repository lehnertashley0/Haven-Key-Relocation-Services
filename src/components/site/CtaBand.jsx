import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export default function CtaBand({
  eyebrow = "Start here",
  title = "Let's find your next home.",
  body = "Create your profile in a few minutes. A relocation specialist takes it from there.",
}) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 lg:px-8 lg:pb-28">
      <div className="relative overflow-hidden rounded-[28px] bg-sage-deep px-7 py-14 text-ivory sm:px-14 lg:py-20">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-ivory/15"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-32 right-16 h-72 w-72 rounded-full border border-ivory/10"
          aria-hidden
        />
        <div className="relative max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne">
            {eyebrow}
          </p>
          <h2 className="mt-4 font-heading text-[32px] font-light leading-[1.1] sm:text-[44px]">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-[14px] leading-[1.8] text-ivory/75">{body}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/register"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-ivory px-7 py-3.5 text-[13.5px] font-medium text-ink transition-all hover:bg-ivory/90"
            >
              Create your account
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-full border border-ivory/30 px-7 py-3.5 text-[13.5px] font-medium text-ivory transition-colors hover:border-ivory/60"
            >
              Talk to us first
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}