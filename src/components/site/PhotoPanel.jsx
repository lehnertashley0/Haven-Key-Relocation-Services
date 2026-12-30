/**
 * A photo at full brightness, with the words on a light panel instead of on the picture.
 * Phones and tablets show the photo first and the panel under it.
 */
export default function PhotoPanel({
  image,
  imageAlt = "",
  imagePosition = "50% 50%",
  priority = false,
  tall = false,
  className = "",
  children,
}) {
  return (
    <section
      className={`relative isolate flex flex-col overflow-hidden bg-ivory text-ink xl:justify-end ${
        tall ? "xl:min-h-[max(46rem,100svh)]" : "xl:min-h-[max(38rem,82svh)]"
      } ${className}`}
    >
      <div className={`relative overflow-hidden xl:absolute xl:inset-0 xl:-z-10 xl:h-auto ${tall ? "h-[46svh]" : "h-[40svh]"}`}>
        <img
          src={image}
          alt={imageAlt}
          width="2000"
          height="1333"
          {...(priority ? { fetchPriority: "high" } : { loading: "lazy" })}
          style={{ objectPosition: imagePosition }}
          className={`absolute inset-0 h-full w-full object-cover ${priority ? "hero-photo" : "drift"}`}
        />
      </div>
      <div className="wrap xl:pt-32">
        <div className="relative bg-ivory py-10 before:absolute before:inset-y-0 before:right-full before:w-screen before:bg-ivory xl:w-fit xl:max-w-[43rem] xl:pr-10 xl:py-12 xl:pr-14">{children}</div>
      </div>
    </section>
  );
}
