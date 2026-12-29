import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { heroImage } from "@/lib/sampleProperties";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl gap-16 px-5 pb-20 pt-14 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-24">
        <div className="fade-up">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-champagne" />
            <span className="eyebrow">Now onboarding our first clients</span>
          </div>

          <h1 className="mt-7 font-heading text-[42px] font-light leading-[1.02] text-ink sm:text-[54px] lg:text-[66px]">
            Your next home,
            <br />
            <span className="italic text-sage-deep">researched for you.</span>
          </h1>

          <p className="mt-7 max-w-lg text-[15px] leading-[1.8] text-muted-foreground">
            Tell us where you are moving and what matters most. A dedicated relocation specialist
            researches the market around your requirements, checks availability, prepares your
            personalized recommendations, and helps coordinate every next step.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/register"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[13.5px] font-medium text-ivory transition-all hover:bg-ink/90"
            >
              Start your relocation profile
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex items-center justify-center rounded-full border border-ink/15 px-7 py-3.5 text-[13.5px] font-medium text-ink transition-colors hover:border-ink/40"
            >
              See how it works
            </Link>
          </div>

          <p className="mt-8 max-w-md text-[12px] leading-relaxed tracking-[0.02em] text-muted-foreground">
            PCS moves · Corporate relocations · Healthcare assignments · Families starting over
          </p>
        </div>

        <div className="relative fade-up">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] border border-border/70 bg-sand shadow-[0_40px_80px_-50px_rgba(38,36,31,0.6)]">
            <Image
              src={heroImage}
              alt="Sunlit living room in a newly found home"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-8 left-0 w-[262px] rounded-2xl border border-border/70 bg-ivory/95 p-5 shadow-[0_24px_50px_-30px_rgba(38,36,31,0.55)] backdrop-blur-sm sm:-left-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sage-deep">
              Relocation profile
            </p>
            <p className="mt-2 font-heading text-[19px] leading-tight text-ink">Rental · 3 bed</p>
            <p className="mt-1 text-[12px] text-muted-foreground">Budget up to $3,000/mo</p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div className="h-full w-2/3 rounded-full bg-sage" />
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Shortlist in progress by your specialist
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}