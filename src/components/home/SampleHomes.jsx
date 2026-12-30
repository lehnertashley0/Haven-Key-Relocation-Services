import PropertyCard from "@/components/site/PropertyCard";
import { sampleProperties } from "@/lib/sampleProperties";

export default function SampleHomes() {
  return (
    <section className="overflow-hidden bg-night py-24 text-ivory lg:py-36">
      <div className="wrap flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="headline reveal max-w-[20ch]">A short list, with a reason behind every home.</h2>
        <p className="max-w-[44ch] text-[16px] leading-[1.7] text-ivory/75">
          These are samples, not available listings. Your real recommendations appear in your private
          dashboard.
        </p>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Sample recommendations"
        className="rail mt-14 flex snap-x snap-proximity gap-5 overflow-x-auto pb-6"
      >
        {sampleProperties.map((property) => (
          <div key={property.id} className="w-[82vw] max-w-[440px] shrink-0 snap-start">
            <PropertyCard property={property} tone="dark" showNote />
          </div>
        ))}
      </div>
    </section>
  );
}
