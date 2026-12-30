import { createFileRoute } from "@tanstack/react-router";
import { CookieButtons } from "@/components/site/CookieChoice";
import LegalPage, { ContactEmail, LegalTable, legalHead, Section } from "@/components/site/LegalPage";
import { useCookieChoice } from "@/lib/cookieChoice";

const SUMMARY = "What this site keeps in your browser, what is optional, and where to change your answer.";

export const Route = createFileRoute("/_site/cookies")({
  head: () => legalHead("Cookie Policy", SUMMARY),
  component: CookiesPage,
});

const ESSENTIAL = [
  ["Sign-in", "Keeps you signed in to your account", "Until you log out or clear it"],
  ["Cookie choice", "Remembers your answer, so we do not keep asking", "12 months"],
  ["Where you are moving", "Carries the city and the apartment-or-house choice you enter on the home page into your relocation profile", "Until you save your profile or close the tab"],
  ["Scroll position", "Returns you to the same place when you go back a page", "Until you close the tab"],
];

const ANSWERS = {
  accepted: "You accepted visitor statistics.",
  declined: "Visitor statistics are off for this browser.",
  unasked: "You have not chosen yet, so visitor statistics are off.",
};

function CookiesPage() {
  const choice = useCookieChoice();

  return (
    <LegalPage title="Cookie Policy" description={SUMMARY}>
      <Section title="Your choice">
        <div className="flex flex-col gap-5 rounded-[2px] border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className="text-ink">
            {ANSWERS[choice] ?? "Checking your choice…"}
          </p>
          <CookieButtons />
        </div>
        <p>
          You can change this at any time. It applies to this browser on this device.
        </p>
      </Section>

      <Section title="What is essential">
        <p>
          Cookies are small files a website keeps in your browser. This site mostly uses your
          browser&rsquo;s own storage instead, which does the same job. These items make the site work, so
          they are not optional:
        </p>
        <LegalTable
          caption="Essential browser storage"
          columns={["Item", "What it is for", "How long it stays"]}
          rows={ESSENTIAL}
        />
      </Section>

      <Section title="What is optional">
        <p>
          <strong>Visitor statistics.</strong> If you accept, Vercel, the company that hosts this
          site, counts your visits to our public pages. It records the page, the time, the site that
          referred you, your approximate location, and your browser and device type. It sets no
          cookie, and the code it uses to recognize a repeat visit is discarded after 24 hours.
        </p>
        <p>
          We do not count visits to sign-in pages, your dashboard or private links we send you, and we do not
          record anything you type. If you
          decline, the statistics code is not loaded.
        </p>
        <p>We do not use advertising cookies or social media trackers.</p>
      </Section>

      <Section title="Other companies">
        <p>
          The site&rsquo;s fonts come from Google, which receives your IP address and browser details when
          they load. If you choose Continue with Google, Google uses its own cookies on its sign-in
          page, under its own policy.
        </p>
      </Section>

      <Section title="Using your browser's settings">
        <p>
          You can also clear or block storage in your browser. Clearing it signs you out and removes
          your answer above. Blocking it stops you from staying signed in. Questions? Write to{" "}
          <ContactEmail />.
        </p>
      </Section>
    </LegalPage>
  );
}
