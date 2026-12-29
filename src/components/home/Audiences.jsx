import { Shield, Briefcase, Stethoscope, Users } from "lucide-react";

const AUDIENCES = [
  {
    icon: Shield,
    title: "Military & PCS",
    body: "Short-notice orders, tight timelines, and a family that needs a real answer about schools and commute.",
  },
  {
    icon: Briefcase,
    title: "Corporate & new hires",
    body: "Relocating for a role, often before the first day. We work to your start date, not ours.",
  },
  {
    icon: Stethoscope,
    title: "Healthcare & travel staff",
    body: "Assignments from three months to three years, near the hospital and with the parking you need.",
  },
  {
    icon: Users,
    title: "Families & individuals",
    body: "A fresh start in a new state, with the neighborhoods, space and pets considered from the beginning.",
  },
];

export default function Audiences() {
  return (
    <section className="border-y border-border/70 bg-ink text-ivory">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne">
            Who we help
          </p>
          <h2 className="mt-4 font-heading text-[32px] font-light leading-[1.12] sm:text-[40px]">
            Built for people moving under pressure.
          </h2>
        </div>

        <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="border-t border-ivory/15 pt-6">
              <Icon className="h-5 w-5 text-champagne" strokeWidth={1.5} />
              <h3 className="mt-5 font-heading text-[18px] text-ivory">{title}</h3>
              <p className="mt-2.5 text-[13px] leading-[1.75] text-ivory/65">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}