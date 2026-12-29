import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, Sparkles, MessageSquare, Inbox, ArrowRight, AlertCircle } from "lucide-react";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import StatCard from "@/components/app/StatCard";
import CustomerTable from "@/components/admin/CustomerTable";
import {
  listAllRecommendations,
  listContactMessages,
  listProfiles,
  listRecentMessages,
} from "@/lib/api";
import { relativeDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const { data, loading } = useAsync(async () => {
    const [profiles, recommendations, messages, inquiries] = await Promise.all([
      listProfiles(),
      listAllRecommendations(),
      listRecentMessages(200),
      listContactMessages(),
    ]);
    return { profiles, recommendations, messages, inquiries };
  }, []);

  if (loading) return <LoadingBlock rows={4} />;

  const { profiles, recommendations, messages, inquiries } = data || {};
  const counts = (recommendations || []).reduce((acc, rec) => {
    acc[rec.customer_email] = (acc[rec.customer_email] || 0) + 1;
    return acc;
  }, {});
  const active = (profiles || []).filter((p) => p.stage !== "Closed").length;
  const unassigned = (profiles || []).filter((p) => !p.specialist_id && !p.specialist_name);
  const newInquiries = (inquiries || []).filter((i) => i.status === "New");
  const unreadFromClients = (messages || []).filter((m) => m.sender_role === "Customer" && !m.read);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Administration</p>
        <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
          Relocation operations
        </h1>
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          Clients, property research and conversations in one place.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Clients" value={(profiles || []).length} hint={`${active} active searches`} icon={Users} />
        <StatCard
          label="Properties delivered"
          value={(recommendations || []).length}
          hint="Total recommendations sent"
          icon={Sparkles}
        />
        <StatCard
          label="Client messages"
          value={unreadFromClients.length}
          hint="Awaiting a reply"
          icon={MessageSquare}
        />
        <StatCard
          label="New inquiries"
          value={newInquiries.length}
          hint="From the contact form"
          icon={Inbox}
        />
      </div>

      {unassigned.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-champagne/50 bg-champagne-soft/40 px-5 py-4">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sage-deep" strokeWidth={1.8} />
          <p className="text-[12.5px] leading-relaxed text-ink/80">
            {unassigned.length} client{unassigned.length > 1 ? "s" : ""} without a specialist.{" "}
            <Link to="/admin/customers" className="font-medium underline underline-offset-2">
              Assign one now
            </Link>
          </p>
        </div>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-[20px] text-ink">Recent clients</h2>
          <Link
            to="/admin/customers"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-ink"
          >
            All clients <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {(profiles || []).length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-sand/30 px-6 py-10 text-center text-[12.5px] text-muted-foreground">
            No relocation profiles yet. They appear here as soon as a client completes the questionnaire.
          </p>
        ) : (
          <CustomerTable profiles={(profiles || []).slice(0, 6)} recommendationCounts={counts} />
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[17px] text-ink">Latest inquiries</h2>
            <Link to="/admin/inquiries" className="text-[11.5px] text-muted-foreground hover:text-ink">
              Open inbox
            </Link>
          </div>
          {(inquiries || []).length === 0 ? (
            <p className="mt-4 text-[12px] text-muted-foreground">No contact form submissions yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {(inquiries || []).slice(0, 4).map((inquiry) => (
                <li key={inquiry.id} className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-medium text-ink">{inquiry.name}</p>
                    <span className="text-[10px] text-muted-foreground">
                      {relativeDate(inquiry.created_date)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    {inquiry.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[17px] text-ink">Awaiting your reply</h2>
            <Link to="/admin/messages" className="text-[11.5px] text-muted-foreground hover:text-ink">
              Conversations
            </Link>
          </div>
          {unreadFromClients.length === 0 ? (
            <p className="mt-4 text-[12px] text-muted-foreground">Every client message has been answered.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {unreadFromClients.slice(0, 4).map((message) => (
                <li key={message.id} className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-medium text-ink">
                      {message.customer_name || message.customer_email}
                    </p>
                    <span className="text-[10px] text-muted-foreground">
                      {relativeDate(message.created_date)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    {message.body}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}