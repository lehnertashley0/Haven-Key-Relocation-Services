import PhotoPanel from "@/components/site/PhotoPanel";

/** The top of every inner page. Leaves room for the fixed site header. */
export default function PageHero({ eyebrow, title, description, image, imageAlt, imagePosition }) {
  const words = (
    <>
      {eyebrow && !image && <p className="mb-4 text-[15px] text-sage-deep">{eyebrow}</p>}
      <h1 className="display hero-rise max-w-[18ch] !text-[clamp(2.3rem,1.5rem+2.8vw,4rem)]">{title}</h1>
      <p className="prose-lg hero-rise mt-5 max-w-[56ch] text-ink/80" style={{ "--delay": "120ms" }}>
        {description}
      </p>
    </>
  );

  if (!image) {
    return (
      <section className="bg-sand text-ink">
        <div className="wrap pb-14 pt-36 lg:pb-20 lg:pt-44">{words}</div>
      </section>
    );
  }

  return (
    <PhotoPanel image={image} imageAlt={imageAlt} imagePosition={imagePosition} priority className="pt-[76px] lg:pt-[88px] xl:pt-0">
      {words}
    </PhotoPanel>
  );
}
