import { Link } from "@tanstack/react-router";

/** The logo symbol. Downloadable versions are in public/brand. */
export function LogoSymbol({ tone = "dark", className = "h-10 w-10" }) {
  const main = tone === "light" ? "#f9f6f0" : "#525d4b";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path fill={main} stroke={main} strokeWidth="5" strokeLinejoin="round" d="M32 7 55.500 26V58.500H8.500V26Z"/>
      <path fill="#c5a777" d="M36.600 40.600 41 61H23L27.400 40.600a9.200 9.200 0 1 1 9.200 0Z"/>
    </svg>
  );
}

export default function BrandMark({ tone = "dark", compact = false }) {
  const ink = tone === "light" ? "text-ivory" : "text-ink";
  const sub = tone === "light" ? "text-ivory/60" : "text-muted-foreground";

  return (
    <Link to="/" className="group flex items-center gap-3">
      <LogoSymbol tone={tone} className="h-10 w-10 shrink-0 transition-opacity group-hover:opacity-80" />
      <span className="whitespace-nowrap text-left leading-none">
        <span className={`block font-heading text-[19px] font-medium tracking-[-0.01em] ${ink}`}>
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
