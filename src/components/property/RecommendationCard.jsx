import { Link } from "@tanstack/react-router";
import { BedDouble, Bath, Ruler, ArrowUpRight, Bookmark, Heart, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { money, shortDate } from "@/lib/format";

const STATUS_STYLE = {
  Recommended: "bg-sage/15 text-sage-deep",
  Saved: "bg-emerald-50 text-emerald-700",
  Interested: "bg-indigo-50 text-indigo-700",
  Rejected: "bg-stone-100 text-stone-500",
};

export default function RecommendationCard({ property, recommendation, onStatus, busy }) {
  if (!property) return null;
  const photo = property.photos?.[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-all hover:-translate-y-0.5 hover:shadow-[0_26px_50px_-38px_rgba(38,36,31,0.6)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {photo ? (
          <Image
            src={photo}
            alt={property.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            No photo yet
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-ivory/95 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink backdrop-blur">
            {property.listing_type === "Rent" ? "For rent" : "For sale"}
          </span>
          {property.is_sample && (
            <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ivory backdrop-blur">
              Sample
            </span>
          )}
        </div>
        {recommendation && (
          <span
            className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${STATUS_STYLE[recommendation.status] || STATUS_STYLE.Recommended}`}
          >
            {recommendation.status}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-heading text-[19px] text-ink">{money(property.price, property.listing_type)}</p>
          <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
            {property.property_type}
          </span>
        </div>

        <h3 className="mt-1.5 text-[13.5px] font-medium text-ink">{property.title}</h3>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          {property.city}, {property.state}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5" strokeWidth={1.6} /> {property.bedrooms} bd
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-3.5 w-3.5" strokeWidth={1.6} /> {property.bathrooms} ba
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Ruler className="h-3.5 w-3.5" strokeWidth={1.6} />
            {property.sqft ? Number(property.sqft).toLocaleString("en-US") : "—"} sq ft
          </span>
        </div>

        {(recommendation?.note || property.specialist_notes) && (
          <p className="mt-4 line-clamp-3 rounded-xl bg-sand/60 px-3.5 py-3 text-[12px] leading-relaxed text-ink/75">
            {recommendation?.note || property.specialist_notes}
          </p>
        )}

        {recommendation?.sent_date && (
          <p className="mt-3 text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
            Recommended {shortDate(recommendation.sent_date)}
          </p>
        )}

        {(property.listing_source || property.external_url) && (
          <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-muted-foreground">
            <span>{property.listing_source ? `Source: ${property.listing_source}` : "Source: direct"}</span>
            {property.external_url && (
              <a
                href={property.external_url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-0.5 font-medium text-ink underline-offset-2 hover:underline"
              >
                Original listing <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </p>
        )}

        <div className="mt-auto pt-5">
          {onStatus && recommendation && (
            <div className="flex items-center gap-1.5">
              <button
                disabled={busy}
                onClick={() => onStatus(recommendation, "Saved")}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-2.5 py-2 text-[11px] font-medium transition-colors ${
                  recommendation.status === "Saved"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-border text-muted-foreground hover:border-ink/30 hover:text-ink"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" /> Save
              </button>
              <button
                disabled={busy}
                onClick={() => onStatus(recommendation, "Interested")}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-2.5 py-2 text-[11px] font-medium transition-colors ${
                  recommendation.status === "Interested"
                    ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                    : "border-border text-muted-foreground hover:border-ink/30 hover:text-ink"
                }`}
              >
                <Heart className="h-3.5 w-3.5" /> Interest
              </button>
              <button
                disabled={busy}
                onClick={() => onStatus(recommendation, "Rejected")}
                className="inline-flex items-center justify-center rounded-full border border-border px-2.5 py-2 text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
                aria-label="Not for me"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <Link
            to="/dashboard/properties/$propertyId"
            params={{ propertyId: property.id }}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-2.5 text-[11.5px] font-medium text-ivory transition-colors hover:bg-ink/90"
          >
            View details <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}