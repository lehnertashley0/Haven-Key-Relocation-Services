import { Image } from "@/components/ui/image";
import { formatPrice } from "@/lib/sampleProperties";

export default function PropertyCard({ property, showNote }) {
  return (
    <article className="group text-ink">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <Image
          src={property.photo}
          alt={property.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-105"
        />
        <span className="absolute left-0 top-0 bg-ivory px-3 py-1.5 text-[13px] text-ink">
          Sample rental
        </span>
      </div>

      <p className="mt-5 font-heading text-[28px] font-light leading-none">{formatPrice(property)}</p>
      <h3 className="mt-3 font-body text-[16px] font-medium tracking-normal">
        {property.title}, {property.city} {property.state}
      </h3>
      <p className="mt-1 text-[15px] text-muted-foreground">
        {property.bedrooms} bed, {property.bathrooms} bath,{" "}
        {Number(property.sqft).toLocaleString("en-US")} sq ft
      </p>
      {showNote && (
        <p className="mt-4 border-t border-ink/20 pt-4 text-[15px] leading-[1.65] text-muted-foreground">
          {property.note}
        </p>
      )}
    </article>
  );
}
