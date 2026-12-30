import { createFileRoute, Link } from "@tanstack/react-router";
import LegalPage, { ContactEmail, Fact, legalHead, Section } from "@/components/site/LegalPage";
import { LEGAL } from "@/lib/legal";
import { SERVICE_AREA } from "@/lib/serviceArea";

const SUMMARY = "The agreement between you and Haven & Key when you use this site or our relocation service.";

export const Route = createFileRoute("/_site/terms")({
  head: () => legalHead("Terms & Conditions", SUMMARY),
  component: TermsPage,
});

const link = "font-medium text-ink underline underline-offset-4";

function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions" description={SUMMARY}>
      <Section title="Agreeing to these terms">
        <p>
          Haven &amp; Key Relocation Services (&ldquo;Haven &amp; Key&rdquo;, &ldquo;we&rdquo;) is the business
          name of <Fact value={LEGAL.ownerName} needed="owner's full legal name" />, an individual
          working independently in {LEGAL.state}. It is not a company. By creating an
          account or using our service you agree to these terms. If you do not agree, please do not
          use them. You must be at least 18. If you also sign a written scope of work with us and it
          differs from these terms, the signed scope applies to that work.
        </p>
      </Section>

      <Section title="What we do, and what we do not">
        <p>
          We help you find a home to rent in {SERVICE_AREA}. You can be moving from anywhere, but we
          search only in those states. Within the scope you agree with us in writing, we:
        </p>
        <ul>
          <li>search public listing sites, such as Zillow and Apartments.com, for homes that fit your profile;</li>
          <li>share the ones we pick with you, in your dashboard or a message;</li>
          <li>contact the leasing office, owner or agent to ask about availability;</li>
          <li>arrange an in-person or virtual tour, or ask them for a video;</li>
          <li>ask them to send you an application when you want to apply.</li>
        </ul>
        <p>
          From there, you deal with the leasing office, owner or agent directly. They decide whether
          to approve you, and you sign the lease and pay any application fee, deposit or rent to them.
        </p>
        <p>
          You see the homes we choose to share with you, not a full list of what is on the market.
          We do not offer a home-buying, lease-to-own or option-to-buy service.
        </p>
        <p>
          <strong>We are not a real estate brokerage, and we are not licensed real estate agents.</strong>{" "}
          We do not represent you or the owner in a lease, show properties, or negotiate
          terms. The homes we send you are not ours. We are also not a landlord, lender, home
          inspector, mover, or legal, tax or financial adviser.
        </p>
      </Section>

      <Section title="Your account">
        <p>
          Give us accurate information and keep it up to date, because our research depends on it.
          Keep your password private. You are responsible for what happens under your account, so tell
          us right away if you think someone else is using it. You can ask us to close it at any time.
        </p>
      </Section>

      <Section title="Property information">
        <p>
          Details about properties come from listing sites, owners, agents and other sources. We work
          to verify availability, but prices, availability and conditions change quickly and sources
          can be wrong. A recommendation is not a promise that a home is available, suitable or safe,
          or that an application will be accepted.
        </p>
        <p>
          Before you sign or pay anything, visit the home in person or by live video, read the lease
          or contract, confirm who owns or manages it, and get the inspections and professional advice
          you need. The decision is yours. Properties and photos on our public pages are illustrations,
          not available listings.
        </p>
      </Section>

      <Section title="Fair housing">
        <p>
          We support equal housing opportunity. We do not limit, steer or refuse service because of
          race, color, religion, sex, national origin, familial status, disability, or any other
          characteristic protected by federal, state or local law, and we cannot act on requests that
          would. We share facts about an area and where to find official sources, and you decide what
          suits your household.
        </p>
        <p>
          Assistance animals are not pets under fair housing law. If you have one, or need another
          accommodation from us, tell us and we will take it into account.
        </p>
      </Section>

      <Section title="Fees and refunds">
        <p>
          Your account, relocation profile and initial consultation are free. We then give you the scope
          and exact cost in writing. You pay before the search begins, and we share homes with you after
          that. Nothing renews or
          is charged automatically. Paying for a search does not guarantee that you will find, or be
          approved for, a home. Our{" "}
          <Link to="/refunds" className={link}>
            Refund Policy
          </Link>{" "}
          is part of these terms.
        </p>
      </Section>

      <Section title="Using the site fairly">
        <p>Please do not:</p>
        <ul>
          <li>break the law, impersonate anyone, or submit false information;</li>
          <li>harass our team or other people;</li>
          <li>try to reach another person&rsquo;s account or records, or test or bypass our security;</li>
          <li>copy the site in bulk with automated tools, or overload it.</li>
        </ul>
        <p>We may suspend or close an account that does this.</p>
      </Section>

      <Section title="Content">
        <p>
          What you send us stays yours. You allow us to use it to provide the service. The site&rsquo;s
          design, writing and branding belong to us or those who license them to us. You may use the
          recommendations we send you for your own move, but please do not republish them.
        </p>
      </Section>

      <Section title="Other companies">
        <p>
          Agents, landlords, property managers, movers, listing sites and others we may introduce or
          link to are independent. They have their own terms, and we are not responsible for what they
          do.
        </p>
      </Section>

      <Section title="Our responsibility to you">
        <p>
          We will do our work with reasonable care. Beyond that, and as far as the law allows, the
          site and service are provided &ldquo;as is&rdquo;, without other warranties, and we do not
          promise the site will always be available or free of errors.
        </p>
        <p>
          As far as the law allows, we are not liable for indirect losses, and our total liability for
          a claim is limited to what you paid us in the 12 months before it arose. These limits do not
          apply to fraud, to harm we cause on purpose, or to anything the law does not let us limit.
          Some states do not allow some of these limits, so they may not all apply to you.
        </p>
      </Section>

      <Section title="Law and disputes">
        <p>
          Please write to us first, because most problems can be settled quickly. The laws of{" "}
          {LEGAL.state} apply to these terms, along with any consumer
          protections of the state where you live that cannot be waived.
        </p>
      </Section>

      <Section title="Changes and contact">
        <p>
          We may update these terms and will change the date above when we do. If a change matters to
          account holders, we will email them before it takes effect. It will not change the price or
          scope of work already agreed in writing. If part of these terms cannot be enforced, the rest
          still applies.
        </p>
        <p>
          Questions? Write to <ContactEmail />. Our{" "}
          <Link to="/privacy" className={link}>
            Privacy Policy
          </Link>{" "}
          explains how we handle your information.
        </p>
      </Section>
    </LegalPage>
  );
}
