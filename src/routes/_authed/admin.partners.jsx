import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, ExternalLink, Mail, MapPin, Pencil, Phone, Plus, Star } from "lucide-react";
import useAsync from "@/hooks/useAsync";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { Loaded, PageHeader, PrimaryButton, Quiet, QuietButton, SearchBox } from "@/components/admin/parts";
import FieldSelect from "@/components/app/FieldSelect";
import { PARTNER_CATEGORIES } from "@/lib/adminOptions";
import { listPartners } from "@/lib/api";
import { downloadCsv, PARTNER_COLUMNS } from "@/lib/csv";
import { localDay } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/partners")({
  component: AdminPartners,
});

/** A link only for real web addresses; anything else typed in the field is left as text. */
function webAddress(website) {
  if (!website) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(website) ? website : `https://${website}`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function PartnerCard({ partner }) {
  const { open } = useWorkspace();
  const website = webAddress(partner.website);
  const line = "flex items-center gap-2 hover:text-ink";

  return (
    <article className="flex flex-col rounded-2xl border border-border/70 bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-heading text-[17px] leading-tight text-ink">{partner.name}</h2>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            {[partner.category, partner.contact_name].filter(Boolean).join(" · ")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => open("partner", { record: partner })}
          aria-label={`Edit ${partner.name}`}
          className="shrink-0 rounded-full border border-border p-2 text-muted-foreground hover:border-ink/30 hover:text-ink"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-4 space-y-2 text-[12.5px] text-muted-foreground">
        {partner.phone && (
          <a href={`tel:${partner.phone.replace(/[^\d+]/g, "")}`} className={line}>
            <Phone className="h-3.5 w-3.5 shrink-0" /> {partner.phone}
          </a>
        )}
        {partner.email && (
          <a href={`mailto:${partner.email}`} className={line}>
            <Mail className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{partner.email}</span>
          </a>
        )}
        {website && (
          <a href={website} target="_blank" rel="noreferrer" className={line}>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">Visit website</span>
          </a>
        )}
        {partner.service_area && (
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> {partner.service_area}
          </p>
        )}
      </div>
      {partner.notes && <p className="mt-3 line-clamp-3 text-[12.5px] leading-relaxed text-ink/80">{partner.notes}</p>}
      {partner.preferred && (
        <p className="mt-auto flex items-center gap-1.5 pt-4 text-[12px] font-medium text-sage-deep">
          <Star className="h-3.5 w-3.5 fill-current" /> Preferred partner
        </p>
      )}
    </article>
  );
}

function AdminPartners() {
  const { version, refresh, open } = useWorkspace();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const state = useAsync(() => listPartners(), [version]);

  const term = search.trim().toLowerCase();
  const shown = (state.data || [])
    .filter(
      (p) =>
        (category === "all" || p.category === category) &&
        [p.name, p.contact_name, p.service_area, p.category, p.notes].join(" ").toLowerCase().includes(term),
    )
    .sort((a, b) => Number(!!b.preferred) - Number(!!a.preferred));

  return (
    <div className="space-y-6">
      <PageHeader title="Partners" subtitle="Movers, lenders, agents and everyone else you trust with a client">
        <QuietButton
          icon={Download}
          disabled={!shown.length}
          onClick={() => downloadCsv(`partners-${localDay()}.csv`, shown, PARTNER_COLUMNS)}
        >
          Export
        </QuietButton>
        <PrimaryButton icon={Plus} onClick={() => open("partner")}>
          Add partner
        </PrimaryButton>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBox value={search} onChange={setSearch} placeholder="Search by name, area or notes" />
        <div className="w-full sm:w-52">
          <FieldSelect
            value={category}
            onChange={setCategory}
            options={[{ value: "all", label: "All categories" }, ...PARTNER_CATEGORIES]}
          />
        </div>
      </div>

      <Loaded {...state} reload={refresh}>
        {(partners) =>
          shown.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((partner) => (
                <PartnerCard key={partner.id} partner={partner} />
              ))}
            </div>
          ) : (
            <Quiet>
              {partners.length
                ? "No partners match that search."
                : "No partners yet. Add the movers, lenders and agents you recommend to clients."}
            </Quiet>
          )
        }
      </Loaded>
    </div>
  );
}
