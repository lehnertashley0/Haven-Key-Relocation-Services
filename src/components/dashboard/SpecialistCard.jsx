import { Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageSquare } from "lucide-react";
import { Image } from "@/components/ui/image";
import { initials } from "@/lib/format";

export default function SpecialistCard({ specialist, compact }) {
  if (!specialist) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-sand/30 p-6">
        <p className="font-heading text-[16px] text-ink">Specialist assignment pending</p>
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
          A relocation specialist will be assigned to your search shortly. You will be notified as
          soon as they introduce themselves.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Your relocation specialist
      </p>
      <div className="mt-4 flex items-center gap-3.5">
        {specialist.photo_url ? (
          <div className="relative h-12 w-12 overflow-hidden rounded-full bg-sand">
            <Image
              src={specialist.photo_url}
              alt={specialist.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        ) : (
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage/15 text-[13px] font-semibold text-sage-deep">
            {initials(specialist.name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-heading text-[17px] leading-tight text-ink">{specialist.name}</p>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">{specialist.title}</p>
        </div>
      </div>

      {!compact && specialist.bio && (
        <p className="mt-4 text-[12px] leading-[1.75] text-muted-foreground">{specialist.bio}</p>
      )}

      {specialist.regions?.length > 0 && (
        <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} /> {specialist.regions.join(" · ")}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          to="/dashboard/messages"
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[11.5px] font-medium text-ivory"
        >
          <MessageSquare className="h-3.5 w-3.5" /> Send a message
        </Link>
        {specialist.email && (
          <a
            href={`mailto:${specialist.email}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-[11.5px] font-medium text-ink"
          >
            <Mail className="h-3.5 w-3.5" /> Email
          </a>
        )}
      </div>
    </div>
  );
}