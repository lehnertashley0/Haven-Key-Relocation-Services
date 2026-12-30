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
        image="/images/scottsdale-courtyard.webp"
        imageAlt="Courtyard home with desert mountains behind it"
      />
      <section className="wrap py-20 lg:py-32">
        <ContactForm />
      </section>
    </>
  );
}