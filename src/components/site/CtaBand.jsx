import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import PhotoPanel from "@/components/site/PhotoPanel";

export default function CtaBand({
  title = "Let's find your next home.",
  body = "Create your profile in a few minutes. A relocation specialist takes it from there.",
  image = "/images/house-porch.webp",
  imagePosition,
}) {
  return (
    <PhotoPanel image={image} imagePosition={imagePosition}>
      <h2 className="display max-w-[14ch] !text-[clamp(2.3rem,1.5rem+2.8vw,4rem)]">{title}</h2>
      <p className="prose-lg mt-5 max-w-[50ch] text-ink/80">{body}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/register" className="btn btn-ink">
          Create your account
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link to="/contact" className="btn btn-line">
          Talk to us first
        </Link>
      </div>
    </PhotoPanel>
  );
}
