import { createFileRoute, Link } from "@tanstack/react-router";
import LegalPage, { ContactEmail, legalHead, Section } from "@/components/site/LegalPage";
import { LEGAL } from "@/lib/legal";

const SUMMARY = "What is free, when you pay, and how to ask for your money back.";

export const Route = createFileRoute("/_site/refunds")({
  head: () => legalHead("Refund Policy", SUMMARY),
  component: RefundsPage,
});

function RefundsPage() {
  return (
    <LegalPage title="Refund Policy" description={SUMMARY}>
      <Section title="What is free">
        <p>
          Creating an account, completing your relocation profile and the initial consultation are
          free, so there is nothing to refund.
        </p>
      </Section>

      <Section title="When you pay">
        <p>
          We give you the scope of work and the exact cost in writing before any paid work begins.
          Nothing is charged automatically, nothing renews by itself, and this website does not
          currently take payments.
        </p>
      </Section>

      <Section title="When you get money back">
        {!LEGAL.refundTermsConfirmed && (
          <p>
            <mark className="rounded bg-champagne-soft px-1.5 py-0.5 text-ink">
              [Suggested terms: the owner still needs to confirm this section]
            </mark>
          </p>
        )}
        <ul>
          <li>
            <strong>Before we start:</strong> cancel for any reason and we refund everything you paid.
          </li>
          <li>
            <strong>After we start:</strong> cancel at any time and we refund the part of the work in
            your written scope that we have not done yet.
          </li>
          <li>
            <strong>If we cannot do the work:</strong> we refund everything you paid for the part we
            did not deliver.
          </li>
        </ul>
        <p>
          Work we have completed is not refundable just because you chose a different home or your
          plans changed, except for the rental searches described next.
        </p>
      </Section>

      <Section title="Rental searches">
        <p>
          Some states, including California, New York and North Carolina, have their own rules for
          fees paid to find a rental. They can require most or all of the fee to be refunded if you do
          not rent a home through the service, even when the search itself is finished. Where those
          rules apply to you, we follow them instead of the terms above.
        </p>
      </Section>

      <Section title="How to ask">
        <p>
          Email <ContactEmail /> from the address on your account and tell us what you would like
          refunded. We will confirm the amount in writing and return approved refunds the same way
          you paid.
        </p>
      </Section>

      <Section title="What we cannot refund">
        <p>
          Money you pay to someone else, such as a landlord, property manager, agent, inspector,
          lender or mover, is covered by their terms. That includes application fees and deposits.
          We will help you find the right person to ask.
        </p>
      </Section>

      <Section title="Your legal rights">
        <p>
          Your state may give you other refund or cancellation rights. Nothing here, or in our{" "}
          <Link to="/terms" className="font-medium text-ink underline underline-offset-4">
            Terms &amp; Conditions
          </Link>
          , takes those away. Where the law gives you more than this policy does, the law applies.
        </p>
      </Section>
    </LegalPage>
  );
}
