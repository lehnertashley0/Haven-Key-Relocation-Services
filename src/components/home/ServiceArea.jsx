import { Link } from "@tanstack/react-router";
import { SERVICE_STATES } from "@/lib/serviceArea";

export default function ServiceArea() {
  return (
    <section id="where-we-search" className="wrap py-24 lg:py-36">
      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
        <h2 className="headline reveal max-w-[18ch] text-ink">Four states, wherever you're moving from.</h2>
        <p className="max-w-[52ch] text-[16px] leading-[1.7] text-muted-foreground">
          We search for rentals in these states only. Headed somewhere else?{" "}
          <Link to="/contact" className="text-ink underline underline-offset-4 hover:opacity-80">
            Tell us where
          </Link>
          , and we'll let you know if we open there.
        </p>
      </div>
      <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICE_STATES.map(({ code, name, cities }) => (
          <li key={code} className="reveal border-t border-ink/25 pt-6">
            <h3 className="font-heading text-[30px] font-light leading-none text-ink">{name}</h3>
            <p className="mt-4 text-[16px] leading-[1.7] text-muted-foreground">{cities} and beyond</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
