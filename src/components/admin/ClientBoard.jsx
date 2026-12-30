import { useState } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import FieldSelect from "@/components/app/FieldSelect";
import { ClientLink } from "@/components/admin/WorkItems";
import { budgetLabel, placeLabel, shortDate, STAGES } from "@/lib/format";

/** One column per stage. Cards can be dragged, or moved with the menu on each card. */
export default function ClientBoard({ profiles, onMove }) {
  const [over, setOver] = useState(null);

  return (
    <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-4 lg:mx-0 lg:px-0">
      {STAGES.map((stage) => {
        const cards = profiles.filter((p) => (p.stage || STAGES[0]) === stage);
        return (
          <section
            key={stage}
            aria-label={stage}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(stage);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setOver(null);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setOver(null);
              const profile = profiles.find((p) => p.id === event.dataTransfer.getData("text/plain"));
              if (profile && profile.stage !== stage) onMove(profile, stage);
            }}
            className={`flex min-h-[320px] min-w-[172px] flex-1 flex-col rounded-2xl p-2 transition-colors ${
              over === stage ? "bg-sage/20" : "bg-sand/60"
            }`}
          >
            <h2 className="flex items-center justify-between px-1.5 pb-3 pt-1 font-body text-[13px] font-medium tracking-normal text-ink">
              {stage} <span className="text-muted-foreground">{cards.length}</span>
            </h2>
            <ul className="space-y-2.5">
              {cards.map((profile) => (
                <li
                  key={profile.id}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", profile.id);
                    event.dataTransfer.effectAllowed = "move";
                  }}
                  className="cursor-grab rounded-xl border border-border/70 bg-card p-3 active:cursor-grabbing"
                >
                  <ClientLink profile={profile} className="block text-[13.5px] font-medium text-ink hover:underline">
                    {profile.customer_name}
                  </ClientLink>
                  <div className="mt-1.5 space-y-1 text-[12px] text-muted-foreground">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {placeLabel(profile.destination_city, profile.destination_state) || "No destination yet"}
                    </p>
                    {profile.relocation_date && (
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-3 w-3 shrink-0" /> Moves {shortDate(profile.relocation_date)}
                      </p>
                    )}
                    <p>
                      {profile.move_type || "Rent or buy?"}
                      {profile.max_budget ? `, ${budgetLabel(profile).toLowerCase()}` : ""}
                    </p>
                    <p>{profile.specialist_name || "No specialist"}</p>
                  </div>
                  <div className="mt-3 [&_button]:h-8 [&_button]:text-[12px]">
                    <FieldSelect
                      value=""
                      placeholder="Move to…"
                      onChange={(next) => onMove(profile, next)}
                      options={STAGES.filter((option) => option !== stage)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
