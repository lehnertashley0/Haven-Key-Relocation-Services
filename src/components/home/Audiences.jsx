const AUDIENCES = [
  {
    title: "Military & PCS",
    body: "Short-notice orders, tight timelines, and a family that needs a real answer about schools and commute.",
  },
  {
    title: "Corporate & new hires",
    body: "Relocating for a role, often before the first day. We work to your start date, not ours.",
  },
  {
    title: "Healthcare & travel staff",
    body: "Assignments from three months to three years, near the hospital and with the parking you need.",
  },
  {
    title: "Families & individuals",
    body: "A fresh start in a new state, with the neighborhoods, space and pets considered from the beginning.",
  },
];

export default function Audiences() {
  return (
    <section className="wrap py-24 lg:py-40">
      <p className="prose-lg max-w-[40ch] text-muted-foreground">
        Built for people moving under pressure, whoever set the deadline.
      </p>
      <ul className="mt-10">
        {AUDIENCES.map(({ title, body }) => (
          <li
            key={title}
            className="reveal grid gap-3 border-t border-ink/25 py-8 last:border-b lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16 lg:py-10"
          >
            <h2 className="headline text-ink">{title}</h2>
            <p className="max-w-[52ch] text-[16px] leading-[1.7] text-muted-foreground">{body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
