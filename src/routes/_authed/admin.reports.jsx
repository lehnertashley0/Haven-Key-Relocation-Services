import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import useAsync from "@/hooks/useAsync";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { BarList, ColumnChart } from "@/components/admin/Charts";
import { Card, Loaded, PageHeader, Quiet, QuietButton } from "@/components/admin/parts";
import FieldSelect from "@/components/app/FieldSelect";
import {
  listAllRecommendations,
  listContactMessages,
  listOpenTasks,
  listPartners,
  listProfiles,
} from "@/lib/api";
import { CLIENT_COLUMNS, downloadCsv, INQUIRY_COLUMNS, PARTNER_COLUMNS } from "@/lib/csv";
import { localDay, placeLabel, STAGES } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/reports")({
  component: AdminReports,
});

const PERIODS = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "365", label: "Last 12 months" },
  { value: "all", label: "All time" },
];

const RESPONSES = [
  ["Interested", "Interested"], ["Saved", "Saved"], ["Rejected", "Passed"], ["Recommended", "No answer yet"],
];

function countBy(items, key) {
  const counts = new Map();
  for (const item of items) {
    const label = key(item);
    if (label) counts.set(label, (counts.get(label) || 0) + 1);
  }
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

/** New clients in each of the last six calendar months. */
function newClientsByMonth(profiles) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = localDay(month).slice(0, 7);
    return {
      key,
      label: month.toLocaleDateString("en-US", { month: "short" }),
      title: month.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      value: profiles.filter((p) => localDay(new Date(p.created_date)).startsWith(key)).length,
    };
  });
}

function Figure({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5">
      <p className="text-[12.5px] text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-[30px] font-light leading-none text-ink">{value}</p>
      <p className="mt-2 text-[12px] text-muted-foreground">{hint}</p>
    </div>
  );
}

function AdminReports() {
  const { version, refresh } = useWorkspace();
  const [period, setPeriod] = useState("90");
  const state = useAsync(async () => {
    const [profiles, recommendations, inquiries, partners, tasks] = await Promise.all([
      listProfiles(),
      listAllRecommendations(),
      listContactMessages(),
      listPartners(),
      listOpenTasks(),
    ]);
    return { profiles, recommendations, inquiries, partners, tasks };
  }, [version]);

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="How the business is doing">
        <div className="w-44 [&_button]:h-10 [&_button]:rounded-full [&_button]:bg-card">
          <FieldSelect value={period} onChange={setPeriod} options={PERIODS} />
        </div>
      </PageHeader>
      <Loaded {...state} reload={refresh}>
        {(data) => <Report {...data} period={period} />}
      </Loaded>
    </div>
  );
}

function Report({ profiles, recommendations, inquiries, partners, tasks, period }) {
  const { specialists } = useWorkspace();
  const since = period === "all" ? 0 : Date.now() - Number(period) * 86400000;
  const recent = (items) => items.filter((item) => new Date(item.created_date).getTime() >= since);

  const newClients = recent(profiles);
  const sent = recent(recommendations);
  const liked = sent.filter((r) => ["Saved", "Interested"].includes(r.status)).length;
  const active = profiles.filter((p) => p.stage !== "Closed");
  const destinations = countBy(newClients, (p) => placeLabel(p.destination_city, p.destination_state)).slice(0, 6);
  const today = localDay();

  const workload = [...specialists, { id: undefined, name: "Unassigned" }]
    .map((s) => ({
      name: s.name,
      clients: active.filter((p) => p.specialist_id === s.id).length,
      closed: profiles.filter((p) => p.stage === "Closed" && p.specialist_id === s.id).length,
      open: tasks.filter((t) => t.specialist_id === s.id).length,
      overdue: tasks.filter((t) => t.specialist_id === s.id && t.due_date && t.due_date < today).length,
    }))
    .filter((row) => row.name !== "Unassigned" || row.clients || row.open);

  const exports = [
    ["Clients", profiles, CLIENT_COLUMNS],
    ["Inquiries", inquiries, INQUIRY_COLUMNS],
    ["Partners", partners, PARTNER_COLUMNS],
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Figure label="New clients" value={newClients.length} hint={`${active.length} active now`} />
        <Figure label="Inquiries" value={recent(inquiries).length} hint="From the contact form" />
        <Figure label="Homes recommended" value={sent.length} hint={`${liked} saved or marked interested`} />
        <Figure
          label="Clients like"
          value={sent.length ? `${Math.round((liked / sent.length) * 100)}%` : "—"}
          hint="Of the homes you recommend"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="New clients, last 6 months">
          <ColumnChart rows={newClientsByMonth(profiles)} />
        </Card>
        <Card title="Where clients are now">
          <BarList
            rows={STAGES.map((stage) => ({
              label: stage,
              value: profiles.filter((p) => (p.stage || STAGES[0]) === stage).length,
            }))}
          />
        </Card>
        <Card title="How clients answered recommendations">
          {sent.length ? (
            <BarList
              rows={RESPONSES.map(([status, label]) => ({
                label,
                value: sent.filter((r) => r.status === status).length,
              }))}
            />
          ) : (
            <Quiet>No homes recommended in this period.</Quiet>
          )}
        </Card>
        <Card title="Top destinations for new clients">
          {destinations.length ? <BarList rows={destinations} /> : <Quiet>No new clients in this period.</Quiet>}
        </Card>
      </div>

      <Card title="Team workload">
        {workload.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-[13px]">
              <thead className="text-[12px] text-muted-foreground">
                <tr className="border-b border-border/70">
                  <th className="pb-2 font-medium">Specialist</th>
                  <th className="pb-2 text-right font-medium">Active clients</th>
                  <th className="pb-2 text-right font-medium">Closed</th>
                  <th className="pb-2 text-right font-medium">Open tasks</th>
                  <th className="pb-2 text-right font-medium">Overdue</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {workload.map((row) => (
                  <tr key={row.name} className="border-b border-border/60 last:border-b-0">
                    <td className="py-2.5 text-ink">{row.name}</td>
                    <td className="py-2.5 text-right">{row.clients}</td>
                    <td className="py-2.5 text-right">{row.closed}</td>
                    <td className="py-2.5 text-right">{row.open}</td>
                    <td className={`py-2.5 text-right ${row.overdue ? "font-medium text-destructive" : ""}`}>
                      {row.overdue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Quiet>Add a specialist to see their workload.</Quiet>
        )}
      </Card>

      <Card title="Download your data">
        <p className="mb-4 text-[13px] text-muted-foreground">Spreadsheet files that open in Excel or Google Sheets.</p>
        <div className="flex flex-wrap gap-2">
          {exports.map(([name, rows, columns]) => (
            <QuietButton
              key={name}
              icon={Download}
              disabled={!rows.length}
              onClick={() => downloadCsv(`${name.toLowerCase()}-${today}.csv`, rows, columns)}
            >
              {name} ({rows.length})
            </QuietButton>
          ))}
        </div>
      </Card>
    </>
  );
}
