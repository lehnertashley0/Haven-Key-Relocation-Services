import { Image } from "@/components/ui/image";
import { formatPrice } from "@/lib/sampleProperties";

export default function PropertyCard({ property }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border/70 bg-card transition-all hover:-translate-y-0.5 hover:shadow-[0_28px_55px_-40px_rgba(38,36,31,0.6)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <Image
          src={property.photo}
          alt={property.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-ivory/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink backdrop-blur">
          Sample listing
        </span>
      </div>

      <div className="p-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-heading text-[20px] text-ink">{formatPrice(property)}</p>
          <p className="text-[11px] uppercase tracking-[0.16em] text-sage-deep">
            {property.listing_type === "Rent" ? "For rent" : "For sale"}
          </p>
        </div>
        <h3 className="mt-2 text-[14px] font-medium text-ink">{property.title}</h3>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {property.city}, {property.state}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/70 pt-4 text-[12px] text-muted-foreground">
          <span>{property.bedrooms} bed</span>
          <span>{property.bathrooms} bath</span>
          <span>{Number(property.sqft).toLocaleString("en-US")} sq ft</span>
        </div>
      </div>
    </article>
  );
}