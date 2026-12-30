import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const PATHS = [
  {
    to: "/find-a-rental",
    title: "Apartments",
    body: "Communities and buildings across your new city, with pets and parking checked first.",
    image: "/images/charlotte-skyline.webp",
    position: "object-[40%_50%]",
  },
  {
    to: "/find-a-rental",
    title: "Rental homes",
    body: "Houses and townhomes, when you need the yard, the garage or the extra room.",
    image: "/images/fairfax-colonial.webp",
    position: "object-[52%_50%]",
  },
];

export default function HomeTypes() {
  return (
    <section aria-label="What we search for" className="grid gap-1 bg-ivory md:grid-cols-2">
      {PATHS.map(({ to, title, body, image, position }) => (
        <Link
          key={title}
          to={to}
          className="group relative isolate flex min-h-[70svh] items-end overflow-hidden bg-night text-ivory lg:min-h-[86svh]"
        >
          <img
            src={image}
            alt=""
            width="1264"
            height="848"
            loading="lazy"
            className={`absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-105 ${position}`}
          />
          <div className="photo-shade absolute inset-0 -z-10" />
          <div className="w-full p-6 sm:p-10 lg:p-12">
            <h2 className="headline">{title}</h2>
            <div className="mt-4 flex items-end justify-between gap-6">
              <p className="max-w-[36ch] text-[16px] leading-[1.6] text-ivory/85">{body}</p>
              <ArrowRight
                className="h-7 w-7 shrink-0 transition-transform duration-500 motion-safe:group-hover:translate-x-2"
                strokeWidth={1.3}
                aria-hidden="true"
              />
            </div>
          </div>
        </Link>
      ))}
    </section>
  );
}
