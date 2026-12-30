import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, Inbox, MessageSquare, UserPlus, UserX } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import CustomerTable from "@/components/admin/CustomerTable";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { Card, Loaded, PageHeader, Quiet } from "@/components/admin/parts";
import { AppointmentRow, byDueDate, ClientLink, TaskRow } from "@/components/admin/WorkItems";
import {
  listAllRecommendations,
  listAppointments,
  listContactMessages,
  listOpenTasks,
  listProfiles,
  listRecentMessages,
} from "@/lib/api";
import { addDays, dayLabel, firstName, localDay, relativeDate, STAGES } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminToday,
});

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
}

const plural = (count, word, many = `${word}s`) => `${count} ${count === 1 ? word : many}`;

function AdminToday() {
  const { user } = useAuth();
  const { version, refresh } = useWorkspace();
  const state = useAsync(async () => {
    const [profiles, recommendations, messages, inquiries, tasks, appointments] = await Promise.all([
      listProfiles(),
      listAllRecommendations(),
      listRecentMessages(300),
      listContactMessages(),
      listOpenTasks(),
      listAppointments(),
    ]);
    return { profiles, recommendations, messages, inquiries, tasks, appointments };
  }, [version]);

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="space-y-7">
      <PageHeader
        title={`${greeting()}${user?.full_name ? `, ${firstName(user.full_name)}` : ""}`}
        subtitle={today}
      />
      <Loaded {...state} reload={refresh} rows={4}>
        {(data) => <Today {...data} />}
      </Loaded>
    </div>
  );
}

function Today({ profiles, recommendations, messages, inquiries, tasks, appointments }) {
  const { open } = useWorkspace();
  const today = localDay();
  const weekOut = addDays(today, 7);
  const active = profiles.filter((p) => p.stage !== "Closed");
  const counts = {};
  for (const rec of recommendations) counts[rec.customer_email] = (counts[rec.customer_email] || 0) + 1;

  const dueTasks = tasks.filter((t) => t.due_date && t.due_date <= today).sort(byDueDate);
  const upcoming = appointments
    .filter((a) => {
      const day = localDay(new Date(a.starts_at));
      return a.status === "Scheduled" && day >= today && day <= weekOut;
    })
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));

  const unread = messages.filter((m) => m.sender_role === "Customer" && !m.read);
  const newInquiries = inquiries.filter((i) => i.status === "New");
  const unassigned = active.filter((p) => !p.specialist_id && !p.specialist_name);
  const moving = active
    .filter((p) => p.relocation_date >= today && p.relocation_date <= addDays(today, 14))
    .sort((a, b) => a.relocation_date.localeCompare(b.relocation_date));

  const attention = [
    unread.length > 0 && {
      to: "/admin/messages", icon: MessageSquare,
      title: plural(unread.length, "unread client message"),
      detail: `Latest from ${unread[0].customer_name || unread[0].customer_email}, ${relativeDate(unread[0].created_date)}`,
    },
    newInquiries.length > 0 && {
      to: "/admin/inquiries", icon: Inbox,
      title: plural(newInquiries.length, "new inquiry", "new inquiries"),
      detail: `Latest from ${newInquiries[0].name}, ${relativeDate(newInquiries[0].created_date)}`,
    },
    unassigned.length > 0 && {
      to: "/admin/customers", icon: UserX,
      title: `${plural(unassigned.length, "client")} without a specialist`,
      detail: unassigned.slice(0, 3).map((p) => p.customer_name).join(", "),
    },
  ].filter(Boolean);

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="To do today"
          action={
            <Link to="/admin/tasks" className="text-[12.5px] text-muted-foreground hover:text-ink">
              All tasks
            </Link>
          }
        >
          {dueTasks.length === 0 ? (
            <Quiet>
              Nothing due today.{" "}
              <button type="button" onClick={() => open("task")} className="font-medium text-ink underline underline-offset-2">
                Add a task
              </button>
            </Quiet>
          ) : (
            <ul>{dueTasks.slice(0, 7).map((task) => <TaskRow key={task.id} task={task} />)}</ul>
          )}
        </Card>

        <Card
          title="Next 7 days"
          action={
            <Link to="/admin/calendar" className="text-[12.5px] text-muted-foreground hover:text-ink">
              Calendar
            </Link>
          }
        >
          {upcoming.length === 0 && moving.length === 0 ? (
            <Quiet>
              No appointments this week.{" "}
              <button
                type="button"
                onClick={() => open("appointment")}
                className="font-medium text-ink underline underline-offset-2"
              >
                Schedule one
              </button>
            </Quiet>
          ) : (
            <>
              <ul>
                {upcoming.slice(0, 6).map((a) => (
                  <AppointmentRow key={a.id} appointment={a} showDay />
                ))}
              </ul>
              {moving.map((p) => (
                <ClientLink
                  key={p.id}
                  profile={p}
                  className="mt-3 flex items-center gap-3 rounded-xl bg-champagne-soft/60 px-4 py-3 text-[13px] text-ink"
                >
                  <CalendarClock className="h-4 w-4 shrink-0 text-sage-deep" />
                  {p.customer_name} moves {dayLabel(p.relocation_date)}
                </ClientLink>
              ))}
            </>
          )}
        </Card>
      </div>

      {attention.length > 0 && (
        <Card title="Waiting on you">
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {attention.map(({ to, icon: Icon, title, detail }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex h-full items-center gap-3 rounded-xl border border-border/70 px-4 py-3.5 transition-colors hover:border-ink/25 hover:bg-sand/30"
                >
                  <Icon className="h-4 w-4 shrink-0 text-sage-deep" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-medium text-ink">{title}</span>
                    <span className="block truncate text-[12px] text-muted-foreground">{detail}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card
        title={`${plural(active.length, "active client")}`}
        action={
          <Link
            to="/admin/customers"
            search={{ view: "board" }}
            className="text-[12.5px] text-muted-foreground hover:text-ink"
          >
            Open board
          </Link>
        }
      >
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
          {STAGES.map((stage) => (
            <div key={stage}>
              <dd className="font-heading text-[26px] font-light leading-none text-ink">
                {profiles.filter((p) => (p.stage || STAGES[0]) === stage).length}
              </dd>
              <dt className="mt-1.5 text-[12px] text-muted-foreground">{stage}</dt>
            </div>
          ))}
        </dl>
      </Card>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-[18px] text-ink">Recently updated clients</h2>
          <Link to="/admin/customers" className="text-[12.5px] text-muted-foreground hover:text-ink">
            All clients
          </Link>
        </div>
        {profiles.length === 0 ? (
          <Quiet>
            Clients appear here when they fill in the relocation questionnaire.{" "}
            <button
              type="button"
              onClick={() => open("client")}
              className="inline-flex items-center gap-1 font-medium text-ink underline underline-offset-2"
            >
              <UserPlus className="h-3.5 w-3.5" /> Add one yourself
            </button>
          </Quiet>
        ) : (
          <CustomerTable profiles={profiles.slice(0, 5)} recommendationCounts={counts} />
        )}
      </section>
    </>
  );
}
