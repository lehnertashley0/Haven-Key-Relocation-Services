import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import TrustBand from "@/components/home/TrustBand";
import Pillars from "@/components/home/Pillars";
import Steps from "@/components/home/Steps";
import SpecialistValue from "@/components/home/SpecialistValue";
import Audiences from "@/components/home/Audiences";
import PromiseSection from "@/components/home/PromiseSection";
import CtaBand from "@/components/site/CtaBand";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Haven & Key — Your next home, researched for you" },
      {
        name: "description",
        content:
          "A nationwide relocation and housing concierge. A dedicated relocation specialist researches the market around your requirements, prepares personalized recommendations, and guides your move.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <TrustBand />
      <Pillars />
      <Steps />
      <SpecialistValue />
      <Audiences />
      <PromiseSection />
      <CtaBand
        eyebrow="Begin your move"
        title="Tell us about your relocation."
        body="Your profile takes about five minutes. From there, a specialist starts researching and your private dashboard fills in."
      />
    </>
  );
}