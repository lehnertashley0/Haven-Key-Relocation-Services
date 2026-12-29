import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import ClientBoard from "@/components/admin/ClientBoard";
import CustomerTable from "@/components/admin/CustomerTable";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import {
  Loaded,
  PageHeader,
  PrimaryButton,
  Quiet,
  QuietButton,
  SearchBox,
  Segmented,
} from "@/components/admin/parts";
import FieldSelect from "@/components/app/FieldSelect";
import { listAllRecommendations, listProfiles } from "@/lib/api";
import { CLIENT_COLUMNS, downloadCsv } from "@/lib/csv";
import { localDay, STAGES } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/customers")({
  validateSearch: (search) => (search.view === "board" ? { view: "board" } : {}),
  component: AdminCustomers,
});

function AdminCustomers() {
  const { view = "list" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { version, refresh, open, specialists } = useWorkspace();
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("all");
  const [specialist, setSpecialist] = useState("all");
  const [moved, setMoved] = useState({});

  const state = useAsync(async () => {
    const [profiles, recommendations] = await Promise.all([listProfiles(), listAllRecommendations()]);
    setMoved({});
    return { profiles, recommendations };
  }, [version]);
  const { data } = state;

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
    return (data?.profiles || [])
      .map((profile) => (moved[profile.id] ? { ...profile, stage: moved[profile.id] } : profile))
      .filter((profile) => {
        const text = [
          profile.customer_name, profile.customer_email, profile.phone, profile.destination_city,
          profile.destination_state, profile.specialist_name,
        ].join(" ").toLowerCase();
        const matchesSpecialist =
          specialist === "all" ||
          (specialist === "nobody" ? !profile.specialist_id : profile.specialist_id === specialist);
        return (
          text.includes(term) &&
          matchesSpecialist &&
          (view === "board" || stage === "all" || profile.stage === stage)
        );
      });
  }, [data?.profiles, moved, search, stage, specialist, view]);

  // The card moves at once; if saving fails, it goes back.
  const move = async (profile, next) => {
    setMoved((prev) => ({ ...prev, [profile.id]: next }));
    try {
      await db.entities.RelocationProfile.update(profile.id, { stage: next });
      toast.success(`${profile.customer_name} moved to ${next}`);
    } catch {
      toast.error("That stage could not be saved.");
    }
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        subtitle={data ? `${filtered.length} of ${data.profiles.length} shown` : "Loading"}
      >
        <Segmented
          label="View"
          value={view}
          onChange={(next) => navigate({ search: next === "board" ? { view: "board" } : {}, replace: true })}
          options={[
            { value: "list", label: "List" },
            { value: "board", label: "Board" },
          ]}
        />
        <QuietButton
          icon={Download}
          disabled={!filtered.length}
          onClick={() => downloadCsv(`clients-${localDay()}.csv`, filtered, CLIENT_COLUMNS)}
        >
          Export
        </QuietButton>
        <PrimaryButton
          icon={UserPlus}
          onClick={() =>
            open("client", {
              onSaved: (profile) =>
                navigate({ to: "/admin/customers/$customerId", params: { customerId: profile.id } }),
            })
          }
        >
          Add client
        </PrimaryButton>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBox value={search} onChange={setSearch} placeholder="Search by name, email, phone or destination" />
        <div className="w-full sm:w-52">
          <FieldSelect
            value={specialist}
            onChange={setSpecialist}
            options={[
              { value: "all", label: "All specialists" },
              { value: "nobody", label: "Unassigned" },
              ...specialists.map((s) => ({ value: s.id, label: s.name })),
            ]}
          />
        </div>
        {view === "list" && (
          <div className="w-full sm:w-52">
            <FieldSelect
              value={stage}
              onChange={setStage}
              options={[{ value: "all", label: "All stages" }, ...STAGES]}
            />
          </div>
        )}
      </div>

      <Loaded {...state} reload={refresh} rows={4}>
        {({ profiles }) => {
          if (view === "board") return <ClientBoard profiles={filtered} onMove={move} />;
          if (!filtered.length) {
            return (
              <Quiet>
                {profiles.length
                  ? "No clients match these filters."
                  : "No clients yet. They appear when someone fills in the relocation questionnaire, or you can add one yourself."}
              </Quiet>
            );
          }
          return <CustomerTable profiles={filtered} recommendationCounts={counts} />;
        }}
      </Loaded>
    </div>
  );
}
