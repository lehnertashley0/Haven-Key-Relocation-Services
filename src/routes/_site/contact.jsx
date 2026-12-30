import { createFileRoute } from "@tanstack/react-router";
import PageHero from "@/components/site/PageHero";
import ContactForm from "@/components/site/ContactForm";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Haven & Key" },
      {
        name: "description",
        content:
          "Talk to a Haven & Key relocation specialist about your move. Replies within one business day.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell us about your move."
        description="Whether you are weighing two cities or already have a start date, we are glad to talk it through before you commit to anything."
        image="/art/front-door.svg"
        imageAlt="Illustration of a welcoming front door with lit porch lamps"
      />
      <section className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
        <ContactForm />
      </section>
    </>
  );
}