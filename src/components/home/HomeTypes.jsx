import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const PATHS = [
  {
    to: "/find-a-rental",
    title: "Apartments",
    body: "Communities and buildings across your new city, with pets and parking checked first.",
    image: "/images/apartments-balconies.webp",
    position: "object-[55%_50%]",
  },
  {
    to: "/find-a-rental",
    title: "Rental homes",
    body: "Houses and townhomes, when you need the yard, the garage or the extra room.",
    image: "/images/house-street.webp",
    position: "object-[62%_50%]",
  },
];

export default function HomeTypes() {
  return (
    <section aria-label="What we search for" className="wrap grid gap-x-8 gap-y-14 md:grid-cols-2">
      {PATHS.map(({ to, title, body, image, position }) => (
        <Link key={title} to={to} className="group text-ink">
          <div className="aspect-[4/3] overflow-hidden bg-sand lg:aspect-[5/4]">
            <img
              src={image}
              alt=""
              width="2000"
              height="1333"
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-105 ${position}`}
            />
          </div>
          <div className="mt-6 flex items-start justify-between gap-6">
            <div>
              <h2 className="headline">{title}</h2>
              <p className="mt-3 max-w-[42ch] text-[16px] leading-[1.7] text-muted-foreground">{body}</p>
            </div>
            <ArrowRight
              className="mt-3 h-7 w-7 shrink-0 transition-transform duration-500 motion-safe:group-hover:translate-x-2"
              strokeWidth={1.3}
              aria-hidden="true"
            />
          </div>
        </Link>
      ))}
    </section>
  );
}
