import { Link } from "@tanstack/react-router";
import MoveBar from "@/components/site/MoveBar";
import { heroImage } from "@/lib/sampleProperties";

export default function Hero() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-night text-ivory">
      <img
        src={heroImage}
        alt="Apartment community around a large swimming pool"
        width="1264"
        height="848"
        fetchPriority="high"
        className="hero-photo absolute inset-0 -z-10 h-full w-full object-cover object-[50%_50%]"
      />
      <div className="photo-shade absolute inset-0 -z-10" />

      <div className="wrap pb-10 pt-40 lg:pb-16">
        <h1 className="display hero-rise max-w-[15ch]">Your next home, researched for you.</h1>
        <p className="prose-lg hero-rise mt-6 max-w-[54ch] text-ivory/85" style={{ "--delay": "120ms" }}>
          Tell us where you are moving and what matters most. A dedicated relocation specialist
          researches the market, checks availability, and brings you a short list worth your time.
        </p>
        <div className="hero-rise mt-9" style={{ "--delay": "240ms" }}>
          <MoveBar />
          <p className="mt-5 text-[15px] text-ivory/75">
            Your profile is free and takes about five minutes.{" "}
            <Link to="/how-it-works" className="text-ivory underline underline-offset-4 hover:opacity-80">
              See how it works
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
