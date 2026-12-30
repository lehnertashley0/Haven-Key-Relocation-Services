import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export default function CtaBand({
  title = "Let's find your next home.",
  body = "Create your profile in a few minutes. A relocation specialist takes it from there.",
  image = "/images/apartments-courtyard.webp",
}) {
  return (
    <section className="relative isolate flex min-h-[80svh] items-end overflow-hidden bg-night text-ivory">
      <img
        src={image}
        alt=""
        width="1264"
        height="848"
        loading="lazy"
        className="drift absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="photo-shade absolute inset-0 -z-10" />
      <div className="wrap flex flex-col gap-10 py-16 lg:flex-row lg:items-end lg:justify-between lg:py-20">
        <div>
          <h2 className="display max-w-[14ch]">{title}</h2>
          <p className="prose-lg mt-6 max-w-[52ch] text-ivory/85">{body}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Link to="/register" className="btn btn-light">
            Create your account
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/contact" className="btn btn-line">
            Talk to us first
          </Link>
        </div>
      </div>
    </section>
  );
}
