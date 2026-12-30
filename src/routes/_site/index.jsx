import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import Pillars from "@/components/home/Pillars";
import HomeTypes from "@/components/home/HomeTypes";
import SampleHomes from "@/components/home/SampleHomes";
import Steps from "@/components/home/Steps";
import SpecialistValue from "@/components/home/SpecialistValue";
import Audiences from "@/components/home/Audiences";
import PromiseSection from "@/components/home/PromiseSection";
import ServiceArea from "@/components/home/ServiceArea";
import CtaBand from "@/components/site/CtaBand";
import { SERVICE_AREA } from "@/lib/serviceArea";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "Haven & Key — Your next home, researched for you" },
      {
        name: "description",
        content:
          `Rental search and relocation help in ${SERVICE_AREA}. A dedicated specialist finds rentals that fit, books your tours, and guides your move.`,
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <Pillars />
      <HomeTypes />
      <ServiceArea />
      <Steps />
      <SampleHomes />
      <Audiences />
      <SpecialistValue />
      <PromiseSection />
      <CtaBand
        title="Tell us about your relocation."
        body="Your profile takes about five minutes. Choose your package, and your specialist shares the homes that fit in your private dashboard."
      />
    </>
  );
}