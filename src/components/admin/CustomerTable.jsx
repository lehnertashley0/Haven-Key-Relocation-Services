import { Link } from "@tanstack/react-router";
import { budgetLabel, placeLabel, relativeDate } from "@/lib/format";

export default function CustomerTable({ profiles, recommendationCounts }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
      <div className="hidden grid-cols-[1.4fr_1.2fr_0.9fr_0.9fr_0.9fr_0.6fr_0.7fr] gap-4 border-b border-border/70 bg-sand/40 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground lg:grid">
        <span>Client</span>
        <span>Destination</span>
        <span>Looking to</span>
        <span>Budget</span>
        <span>Stage</span>
        <span>Recs</span>
        <span>Updated</span>
      </div>

      <ul>
        {profiles.map((profile) => (
          <li key={profile.id} className="border-b border-border/60 last:border-b-0">
            <Link
              to="/admin/customers/$customerId"
              params={{ customerId: profile.id }}
              className="grid gap-1 px-5 py-4 transition-colors hover:bg-sand/30 lg:grid-cols-[1.4fr_1.2fr_0.9fr_0.9fr_0.9fr_0.6fr_0.7fr] lg:items-center lg:gap-4"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-ink">{profile.customer_name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{profile.customer_email}</p>
              </div>
              <p className="text-[12px] text-ink/80">
                {placeLabel(profile.destination_city, profile.destination_state) || "—"}
              </p>
              <p className="text-[12px] text-muted-foreground">{profile.move_type || "—"}</p>
              <p className="text-[12px] text-muted-foreground">{budgetLabel(profile)}</p>
              <p className="text-[11.5px]">
                <span className="rounded-full bg-sage/12 px-2 py-0.5 text-[10px] font-medium text-sage-deep">
                  {profile.stage || "New profile"}
                </span>
              </p>
              <p className="text-[12px] text-muted-foreground">{recommendationCounts?.[profile.customer_email] || 0}</p>
              <p className="text-[11px] text-muted-foreground">{relativeDate(profile.updated_date)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}