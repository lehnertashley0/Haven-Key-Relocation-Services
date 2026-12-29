import { Link } from "@tanstack/react-router";

export default function BrandMark({ tone = "dark", compact = false }) {
  const ink = tone === "light" ? "text-ivory" : "text-ink";
  const sub = tone === "light" ? "text-ivory/60" : "text-muted-foreground";

  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-sage/40 bg-sage/10 transition-colors group-hover:bg-sage/20">
        <span className="font-heading text-[15px] font-medium tracking-tight text-sage-deep">H</span>
        <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-champagne" />
      </span>
      <span className="leading-none">
        <span className={`block font-heading text-[17px] font-medium tracking-[-0.01em] ${ink}`}>
          Haven &amp; Key
        </span>
        {!compact && (
          <span className={`mt-1 block text-[9px] font-medium uppercase tracking-[0.26em] ${sub}`}>
            Relocation Concierge
          </span>
        )}
      </span>
    </Link>
  );
}