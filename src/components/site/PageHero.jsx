import { Image } from "@/components/ui/image";

export default function PageHero({ eyebrow, title, description, image, imageAlt }) {
  return (
    <section className="border-b border-border/70 bg-ivory">
      <div
        className={
          image
            ? "mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:py-24"
            : "mx-auto max-w-3xl px-5 py-16 text-center lg:px-8 lg:py-24"
        }
      >
        <div>
          <div className={image ? "flex items-center gap-3" : "flex items-center justify-center gap-3"}>
            <span className="h-px w-10 bg-champagne" />
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <h1 className="mt-6 font-heading text-[36px] font-light leading-[1.06] text-ink sm:text-[46px] lg:text-[54px]">
            {title}
          </h1>
          <p
            className={
              image
                ? "mt-6 max-w-xl text-[15px] leading-[1.8] text-muted-foreground"
                : "mx-auto mt-6 max-w-2xl text-[15px] leading-[1.8] text-muted-foreground"
            }
          >
            {description}
          </p>
        </div>

        {image && (
          <div className="relative aspect-[5/4] overflow-hidden rounded-[24px] border border-border/70 bg-sand">
            <Image
              src={image}
              alt={imageAlt || ""}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}