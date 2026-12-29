import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import CustomerTable from "@/components/admin/CustomerTable";
import { Input } from "@/components/ui/input";
import FieldSelect from "@/components/app/FieldSelect";
import { listAllRecommendations, listProfiles } from "@/lib/api";
import { STAGES } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/customers")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("all");

  const { data, loading } = useAsync(async () => {
    const [profiles, recommendations] = await Promise.all([
      listProfiles(),
      listAllRecommendations(),
    ]);
    return { profiles, recommendations };
  }, []);

  const counts = useMemo(
    () =>
      (data?.recommendations || []).reduce((acc, rec) => {
        acc[rec.customer_email] = (acc[rec.customer_email] || 0) + 1;
        return acc;
      }, {}),
    [data?.recommendations],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (data?.profiles || []).filter((profile) => {
      const matchesTerm =
        !term ||
        `${profile.customer_name} ${profile.customer_email} ${profile.destination_city} ${profile.destination_state} ${profile.specialist_name}`
          .toLowerCase()
          .includes(term);
      const matchesStage = stage === "all" || profile.stage === stage;
      return matchesTerm && matchesStage;
    });
  }, [data?.profiles, search, stage]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Clients</p>
        <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
          Relocation clients
        </h1>
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          {filtered.length} of {(data?.profiles || []).length} profiles shown
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client, destination or specialist"
            className="h-11 rounded-xl border-border/80 bg-card pl-9 text-[13px]"
          />
        </div>
        <div className="w-full sm:w-56">
          <FieldSelect
            value={stage}
            onChange={setStage}
            options={[{ value: "all", label: "All stages" }, ...STAGES.map((s) => ({ value: s, label: s }))]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingBlock rows={4} />
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-sand/30 px-6 py-12 text-center text-[12.5px] text-muted-foreground">
          No clients match this view yet.
        </p>
      ) : (
        <CustomerTable profiles={filtered} recommendationCounts={counts} />
      )}
    </div>
  );
}