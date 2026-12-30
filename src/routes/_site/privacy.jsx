import { createFileRoute, Link } from "@tanstack/react-router";
import LegalPage, { ContactEmail, Fact, LegalTable, legalHead, Section } from "@/components/site/LegalPage";
import { LEGAL } from "@/lib/legal";

const SUMMARY =
  "What Haven & Key collects when you use this site, why we need it, who handles it, and how to see, correct or delete it.";

export const Route = createFileRoute("/_site/privacy")({
  head: () => legalHead("Privacy Policy", SUMMARY),
  component: PrivacyPage,
});

const SERVICES = [
  ["Supabase", "Stores accounts, relocation profiles, messages and contact form notes", "Everything you give us through this site"],
  ["Vercel", "Runs this website and, only if you accept, counts visits", "Your IP address, browser details and the pages you request"],
  ["Resend", "Delivers account emails, such as sign-up codes and password resets", "Your email address and the contents of that email"],
  ["ImprovMX", "Forwards email sent to our support address", "Your email address and what you write"],
  ["Google", "Signs you in, if you choose Continue with Google, and supplies the site's fonts", "Sign-in details if you use it; your IP address and browser details for fonts"],
];

function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" description={SUMMARY}>
      <Section title="Who we are">
        <p>
          Haven &amp; Key Relocation Services (&ldquo;Haven &amp; Key&rdquo;, &ldquo;we&rdquo;) is the business
          name of <Fact value={LEGAL.ownerName} needed="owner's full legal name" />, an individual
          working independently in {LEGAL.state}. This policy covers
          havenrelocation.com, your client dashboard, and messages you send us. For anything about
          your information, write to <ContactEmail />.
        </p>
      </Section>

      <Section title="What we collect">
        <ul>
          <li>
            <strong>Contact form.</strong> Your name, email address, your message, and your phone
            number if you add it.
          </li>
          <li>
            <strong>Account.</strong> Your email address and password. The password is stored only in
            scrambled (hashed) form, so we cannot read it. If you continue with Google, we receive
            your name, email address and profile picture link from Google, not your Google password.
          </li>
          <li>
            <strong>Relocation profile.</strong> Your name, phone number, current and destination
            cities, move date, budget, home requirements, pets,
            parking, neighborhoods, and anything you write under additional preferences.
          </li>
          <li>
            <strong>Working with us.</strong> Messages between you and our team, the properties we
            recommend, your responses to them, notifications, the stage of your search,
            appointments, tasks, and our team&rsquo;s notes of calls, emails, texts and meetings with you.
            We may start a record for you before you register, for example from a contact form note.
          </li>
          <li>
            <strong>Technical records.</strong> Our hosting and database services keep logs that can
            include your IP address, browser type, and the time and address of each request.
          </li>
          <li>
            <strong>Visitor statistics, only if you accept.</strong> The public page visited, the
            site that referred you, approximate location, and browser and device type. See the{" "}
            <Link to="/cookies" className="font-medium text-ink underline underline-offset-4">
              Cookie Policy
            </Link>
            .
          </li>
        </ul>
        <p>
          Please do not put Social Security numbers, bank or card numbers, or copies of identity
          documents in forms or messages here. We do not need them, and this site does not take
          payments.
        </p>
      </Section>

      <Section title="How we use it">
        <ul>
          <li>To answer you, run your account and keep it secure.</li>
          <li>To research homes, recommend them, and coordinate your move.</li>
          <li>To send account emails you need, such as codes and password resets.</li>
          <li>To fix problems and, if you accept statistics, to learn which pages are useful.</li>
          <li>To meet legal obligations and resolve disputes.</li>
        </ul>
        <p>
          We do not sell your personal information, share it for targeted advertising, or use it to
          make automated decisions about your housing.
        </p>
      </Section>

      <Section title="Who can see it">
        <p>
          Your profile, recommendations and messages are visible to you and to our relocation team,
          including the administrators who support the service. Other clients cannot see them.
        </p>
        <p>
          We may also send you a private link to a page with the homes we picked for you and our
          notes on them. It opens without signing in, so anyone who has the link can see that page.
          It does not show your name or contact details. Share it only with people you trust, and ask
          us if you want it turned off.
        </p>
        <p>
          We share your details with a real estate agent, landlord, property manager or mover only
          when you ask us to or agree to it, for example to arrange a tour or request an application. We may also disclose information when the law requires
          it, to protect someone&rsquo;s safety or rights, or to a new owner if the business is sold, who
          would have to honor this policy.
        </p>
        <p>These companies handle information for us so the site can work:</p>
        <LegalTable
          caption="Companies that handle information for us"
          columns={["Company", "What it does", "What it handles"]}
          rows={SERVICES}
        />
      </Section>

      <Section title="Where it is kept, and for how long">
        <p>
          Our database is in the United States, so if you contact us from another country your
          information is sent to and kept there. Some of the companies above may also process
          information in other countries.
        </p>
        <p>
          We keep your account, profile and messages while your account is open, and contact form
          notes while we may need them to help you. You can ask us to delete them at any time. We may
          keep what we need for legal, tax or security reasons, and only for as long as those reasons
          last.
        </p>
      </Section>

      <Section title="Your choices and rights">
        <p>Wherever you live, you can ask us to:</p>
        <ul>
          <li>tell you what information we hold about you and give you a copy;</li>
          <li>correct it, which you can also do yourself in your relocation profile;</li>
          <li>delete it, including your account.</li>
        </ul>
        <p>
          Write to <ContactEmail /> from the email address on your account. We may ask a question to
          confirm it is you, and we aim to complete requests within 45 days. If we say no, we will
          tell you why, and you can reply to ask us to look again. Asking will never affect the
          service you receive. You may use someone you authorize to ask for you, and you may have
          further rights under your state&rsquo;s law or a right to complain to its attorney general.
        </p>
        <p>
          You can change your answer about visitor statistics on the{" "}
          <Link to="/cookies" className="font-medium text-ink underline underline-offset-4">
            Cookie Policy
          </Link>{" "}
          page. If your browser sends a Global Privacy Control signal, we treat it as a no unless you
          accept here yourself. We do not track you across other websites, so older &ldquo;Do Not
          Track&rdquo; signals change nothing.
        </p>
      </Section>

      <Section title="Security">
        <p>
          The connection to this site is encrypted, and database rules limit each client to their own
          records. No system is perfectly secure, so please use a password you do not use anywhere
          else and tell us right away if you think someone has used your account.
        </p>
      </Section>

      <Section title="Children">
        <p>
          This service is for adults. We do not knowingly collect information from anyone under 18
          directly. If a child has given us information, write to us and we will delete it.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          If we change this policy we will update the date above. If a change affects how we use
          information you already gave us, we will email account holders before it takes effect.
        </p>
      </Section>
    </LegalPage>
  );
}
