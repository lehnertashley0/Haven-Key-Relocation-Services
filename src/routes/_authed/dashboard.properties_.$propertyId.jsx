import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Ruler,
  MapPin,
  CalendarCheck,
  ExternalLink,
  Bookmark,
  Heart,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import { listRecommendationsFor } from "@/lib/api";
import { money, shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/dashboard/properties_/$propertyId")({
  component: PropertyDetail,
});

function PropertyDetail() {
  const { propertyId } = Route.useParams();
  const { user } = useAuth();
  const [activePhoto, setActivePhoto] = useState(0);
  const [busy, setBusy] = useState(false);

  const { data, loading, reload } = useAsync(async () => {
    const [property, recommendations] = await Promise.all([
      db.entities.Property.get(propertyId),
      listRecommendationsFor(user.email),
    ]);
    return { property, recommendation: recommendations.find((r) => r.property_id === propertyId) };
  }, [propertyId, user?.email]);

  const setStatus = async (status) => {
    if (!data?.recommendation) return;
    setBusy(true);
    try {
      await db.entities.Recommendation.update(data.recommendation.id, { status });
      toast.success("Saved");
      reload();
    } catch {
      toast.error("We could not update that property.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingBlock rows={3} />;
  if (!data?.property) {
    return (
      <p className="rounded-2xl border border-border/70 bg-card p-8 text-[13px] text-muted-foreground">
        This property is no longer available to view.
      </p>
    );
  }

  const { property, recommendation } = data;

  if (!recommendation && user?.role !== "admin") {
    return (
      <p className="rounded-2xl border border-border/70 bg-card p-8 text-[13px] text-muted-foreground">
        This property is not part of your shortlist. Your specialist can add it if it fits your
        search.
      </p>
    );
  }

  const photos = property.photos?.length ? property.photos : [];

  return (
    <div className="space-y-7">
      <Link
        to="/dashboard/properties"
        className="inline-flex items-center gap-2 text-[12px] font-medium text-muted-foreground hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to recommendations
      </Link>

      <div className="grid gap-7 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-sand">
            {photos.length ? (
              <Image
                src={photos[activePhoto]}
                alt={property.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Photography to follow
              </div>
            )}
            {property.is_sample && (
              <span className="absolute left-4 top-4 rounded-full bg-ivory/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
                Sample listing
              </span>
            )}
          </div>

          {photos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
              {photos.map((photo, index) => (
                <button
                  key={photo}
                  onClick={() => setActivePhoto(index)}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                    index === activePhoto ? "border-sage-deep" : "border-transparent opacity-70"
                  }`}
                >
                  <Image src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-7 rounded-2xl border border-border/70 bg-card p-6">
            <h2 className="font-heading text-[19px] text-ink">About this home</h2>
            <p className="mt-3 whitespace-pre-line text-[13.5px] leading-[1.85] text-muted-foreground">
              {property.description || "A full description will follow from your specialist."}
            </p>

            {property.specialist_notes && (
              <div className="mt-6 rounded-xl bg-sand/60 p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sage-deep">
                  Specialist's note
                </p>
                <p className="mt-2 text-[13px] leading-[1.8] text-ink/80">
                  {property.specialist_notes}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-border/70 bg-card p-6">
            <p className="font-heading text-[26px] text-ink">
              {money(property.price, property.listing_type)}
            </p>
            <h1 className="mt-2 font-heading text-[19px] leading-snug text-ink">{property.title}</h1>
            <p className="mt-2 flex items-start gap-1.5 text-[12.5px] text-muted-foreground">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
              {property.address ? `${property.address}, ` : ""}
              {property.city}, {property.state} {property.zip}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 border-y border-border/70 py-4 text-center">
              <div>
                <BedDouble className="mx-auto h-4 w-4 text-sage-deep" strokeWidth={1.6} />
                <p className="mt-1.5 text-[12.5px] font-medium text-ink">{property.bedrooms}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Beds</p>
              </div>
              <div>
                <Bath className="mx-auto h-4 w-4 text-sage-deep" strokeWidth={1.6} />
                <p className="mt-1.5 text-[12.5px] font-medium text-ink">{property.bathrooms}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Baths</p>
              </div>
              <div>
                <Ruler className="mx-auto h-4 w-4 text-sage-deep" strokeWidth={1.6} />
                <p className="mt-1.5 text-[12.5px] font-medium text-ink">
                  {property.sqft ? Number(property.sqft).toLocaleString("en-US") : "—"}
                </p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Sq ft</p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Property type</dt>
                <dd className="font-medium text-ink">{property.property_type}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Listing source</dt>
                <dd className="font-medium text-ink">{property.listing_source || "Direct"}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarCheck className="h-3.5 w-3.5" /> Availability checked
                </dt>
                <dd className="font-medium text-ink">
                  {property.availability_verified_date
                    ? shortDate(property.availability_verified_date)
                    : "Pending"}
                </dd>
              </div>
            </dl>

            {property.external_url && (
              <a
                href={property.external_url}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-border px-4 py-2.5 text-[11.5px] font-medium text-ink"
              >
                Original listing <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {recommendation && (
            <div className="rounded-2xl border border-border/70 bg-card p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Your decision
              </p>
              <p className="mt-2 text-[12.5px] text-ink">
                Currently marked{" "}
                <span className="font-medium">{recommendation.status.toLowerCase()}</span>
              </p>
              {recommendation.note && (
                <p className="mt-3 rounded-xl bg-sand/60 px-3.5 py-3 text-[12px] leading-relaxed text-ink/75">
                  {recommendation.note}
                </p>
              )}
              <div className="mt-4 space-y-2">
                <button
                  disabled={busy}
                  onClick={() => setStatus("Saved")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[12px] font-medium text-ivory disabled:opacity-50"
                >
                  <Bookmark className="h-3.5 w-3.5" /> Save to shortlist
                </button>
                <button
                  disabled={busy}
                  onClick={() => setStatus("Interested")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-[12px] font-medium text-ink disabled:opacity-50"
                >
                  <Heart className="h-3.5 w-3.5" /> I'm interested
                </button>
                <button
                  disabled={busy}
                  onClick={() => setStatus("Rejected")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-[12px] font-medium text-muted-foreground hover:border-destructive/40 hover:text-destructive disabled:opacity-50"
                >
                  <X className="h-3.5 w-3.5" /> Not for us
                </button>
              </div>
              <Link
                to="/dashboard/messages"
                className="mt-3 block text-center text-[11.5px] text-muted-foreground hover:text-ink"
              >
                Ask your specialist about this property
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}