import { Link } from "@tanstack/react-router";
import MoveBar from "@/components/site/MoveBar";
import PhotoPanel from "@/components/site/PhotoPanel";

export default function Hero() {
  return (
    <PhotoPanel
      image="/images/rental-family.webp"
      imageAlt="Smiling parents and their baby on the front step of a house with a sign that reads Rental home, rented"
      imagePosition="100% 100%"
      priority
      tall
      className="pt-[76px] lg:pt-[88px] xl:pt-0"
    >
      <h1 className="display hero-rise max-w-[14ch] !text-[clamp(2.5rem,1.5rem+3.4vw,4.6rem)]">
        Your next home, researched for you.
      </h1>
      <p className="prose-lg hero-rise mt-5 max-w-[54ch] text-ink/80" style={{ "--delay": "120ms" }}>
        Tell us where you are moving and what matters most. Your specialist checks what's available
        and brings you a short list worth your time.
      </p>
      <div className="hero-rise mt-7" style={{ "--delay": "240ms" }}>
        <MoveBar />
        <p className="mt-4 text-[15px] text-ink/75">
          Your profile is free and takes about five minutes.{" "}
          <Link to="/how-it-works" className="text-ink underline underline-offset-4 hover:opacity-80">
            See how it works
          </Link>
        </p>
      </div>
    </PhotoPanel>
  );
}
