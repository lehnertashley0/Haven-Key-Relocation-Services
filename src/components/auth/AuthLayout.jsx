import BrandMark from "@/components/site/BrandMark";

// The sign-in pages: a photo on one side, the form on the other. Phones get the form only.
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <div className="relative isolate hidden items-end overflow-hidden bg-sand text-ink lg:flex">
        <img
          src="/images/moving-couple.webp"
          alt=""
          width="2000"
          height="1125"
          className="hero-photo absolute inset-0 -z-10 h-full w-full object-cover object-[42%_50%]"
        />
        <p className="headline max-w-[17ch] bg-ivory p-8 !text-[clamp(1.8rem,2.6vw,2.6rem)] xl:p-10">Your next home, researched for you.</p>
      </div>
      <div className="flex flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-10">
        <BrandMark />
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          <h1 className="font-heading text-[40px] font-light leading-[1.1]">{title}</h1>
          {subtitle && <p className="mt-3 text-[16px] text-muted-foreground">{subtitle}</p>}
          <div className="mt-9 [&_button]:rounded-[2px] [&_input]:rounded-[2px] [&_input]:bg-card">{children}</div>
          {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
        </div>
      </div>
    </div>
  );
}
