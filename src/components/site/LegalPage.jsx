import PageHero from "@/components/site/PageHero";
import { CONTACT_EMAIL, isLegalDraft, LEGAL } from "@/lib/legal";

/** Page title and description, plus "do not list this" for search engines while it is a draft. */
export function legalHead(title, description) {
  return {
    meta: [
      { title: `${title} — Haven & Key` },
      { name: "description", content: description },
      ...(isLegalDraft ? [{ name: "robots", content: "noindex" }] : []),
    ],
  };
}

/** A confirmed fact, or a highlighted note saying what is still needed. */
export function Fact({ value, needed }) {
  if (value) return value;
  return <mark className="rounded bg-champagne-soft px-1.5 py-0.5 text-ink">[Needed: {needed}]</mark>;
}

export function ContactEmail() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-ink underline underline-offset-4">
      {CONTACT_EMAIL}
    </a>
  );
}

export function Section({ title, children }) {
  return (
    <section className="border-t border-border/70 pt-8">
      <h2 className="font-heading text-[26px] font-light text-ink">{title}</h2>
      <div className="mt-4 space-y-4 text-[16px] leading-[1.7] text-muted-foreground [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export function LegalTable({ caption, columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-[2px] border border-border bg-card" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[540px] text-left text-[15px] leading-relaxed">
        <thead className="bg-sand/60 text-ink">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="border-t border-border/70 align-top">
              <th scope="row" className="px-4 py-3 font-medium text-ink">
                {name}
              </th>
              {cells.map((cell) => (
                <td key={cell} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LegalPage({ title, description, children }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} description={description} />
      <div className="wrap py-14 lg:py-20">
        <div className="max-w-3xl space-y-10">
        {isLegalDraft && (
          <p className="rounded-[2px] border border-champagne bg-champagne-soft px-5 py-4 text-[16px] leading-relaxed text-ink">
            <strong className="font-medium">Draft, not in effect.</strong> Highlighted details still
            need to be confirmed, and a lawyer should review this page before it is published.
          </p>
        )}
        <p className="text-[15px] text-muted-foreground">
          In effect from: <Fact value={LEGAL.effectiveDate} needed="the date these pages go live" />
        </p>
        {children}
        </div>
      </div>
    </>
  );
}
