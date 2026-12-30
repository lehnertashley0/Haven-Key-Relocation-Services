/** The top of every inner page. Always dark, because the site header sits on it in white. */
export default function PageHero({ eyebrow, title, description, image, imageAlt, imagePosition = "50% 50%" }) {
  return (
    <section
      className={`relative isolate flex items-end overflow-hidden bg-night text-ivory ${
        image ? "min-h-[78svh]" : ""
      }`}
    >
      {image && (
        <>
          <img
            src={image}
            alt={imageAlt || ""}
            width="1264"
            height="848"
            fetchPriority="high"
            style={{ objectPosition: imagePosition }}
            className="hero-photo absolute inset-0 -z-10 h-full w-full object-cover"
          />
          <div className="photo-shade absolute inset-0 -z-10" />
        </>
      )}
      <div className="wrap pb-12 pt-40 lg:pb-20 lg:pt-48">
        {/* With a photo, the highlighted menu item already says which page this is. */}
        {eyebrow && !image && <p className="hero-rise mb-4 text-[15px] text-champagne">{eyebrow}</p>}
        <h1 className="display hero-rise max-w-[18ch] !text-[clamp(2.4rem,1.4rem+3.8vw,4.75rem)]">
          {title}
        </h1>
        <p className="prose-lg hero-rise mt-6 max-w-[58ch] text-ivory/85" style={{ "--delay": "120ms" }}>
          {description}
        </p>
      </div>
    </section>
  );
}
