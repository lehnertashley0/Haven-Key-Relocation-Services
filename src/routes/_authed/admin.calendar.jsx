import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarPlus, ChevronLeft, ChevronRight, Truck } from "lucide-react";
import useAsync from "@/hooks/useAsync";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { Card, Loaded, PageHeader, PrimaryButton, Quiet, QuietButton } from "@/components/admin/parts";
import { AppointmentRow, ClientLink, TaskRow } from "@/components/admin/WorkItems";
import { listAppointments, listOpenTasks } from "@/lib/api";
import { dayLabel, localDay, timeOfDay } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/calendar")({
  component: AdminCalendar,
});

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Every day shown for a month: whole weeks, Sunday to Saturday. */
function monthDays(year, month) {
  const lead = new Date(year, month, 1).getDay();
  const length = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: Math.ceil((lead + length) / 7) * 7 }, (_, i) => {
    const date = new Date(year, month, i - lead + 1, 12);
    return { day: localDay(date), number: date.getDate(), inMonth: date.getMonth() === month };
  });
}

const CHIP = {
  appointment: "bg-sage/20 text-ink",
  move: "bg-champagne/35 text-ink",
  task: "border border-border bg-card text-muted-foreground",
};

function AdminCalendar() {
  const { version, refresh, open, profiles } = useWorkspace();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(() => localDay());
  const state = useAsync(async () => {
    const [appointments, tasks] = await Promise.all([listAppointments(), listOpenTasks()]);
    return { appointments, tasks };
  }, [version]);

  const step = (count) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + count, 1));
  const goToday = () => {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelected(localDay(now));
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Calendar" subtitle="Appointments, move days and task due dates">
        <PrimaryButton icon={CalendarPlus} onClick={() => open("appointment", { defaults: { day: selected } })}>
          Add appointment
        </PrimaryButton>
      </PageHeader>

      <Loaded {...state} reload={refresh}>
        {({ appointments, tasks }) => {
          const onDay = (day) => ({
            moves: profiles.filter((p) => p.relocation_date === day && p.stage !== "Closed"),
            visits: appointments
              .filter((a) => a.status !== "Cancelled" && localDay(new Date(a.starts_at)) === day)
              .sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
            due: tasks.filter((t) => t.due_date === day),
          });
          const chosen = onDay(selected);
          const empty = !chosen.moves.length && !chosen.visits.length && !chosen.due.length;

          return (
            <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
              <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
                <div className="flex items-center gap-2 px-4 py-4 sm:px-5">
                  <h2 className="mr-auto font-heading text-[19px] text-ink">
                    {month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </h2>
                  <QuietButton onClick={goToday}>Today</QuietButton>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous month"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-border hover:border-ink/30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next month"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-border hover:border-ink/30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 border-t border-border/70 text-center text-[12px] text-muted-foreground">
                  {WEEKDAYS.map((name) => (
                    <span key={name} className="py-2">
                      {name}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {monthDays(month.getFullYear(), month.getMonth()).map(({ day, number, inMonth }) => {
                    const { moves, visits, due } = onDay(day);
                    const chips = [
                      ...moves.map((p) => ({ id: p.id, type: "move", text: `${p.customer_name} moves` })),
                      ...visits.map((a) => ({ id: a.id, type: "appointment", text: `${timeOfDay(a.starts_at)} ${a.title}` })),
                      ...due.map((t) => ({ id: t.id, type: "task", text: t.title })),
                    ];
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelected(day)}
                        aria-pressed={selected === day}
                        aria-label={`${dayLabel(day)}, ${chips.length} item${chips.length === 1 ? "" : "s"}`}
                        className={`flex min-h-[60px] min-w-0 flex-col gap-1 border-t border-border/60 p-1.5 text-left align-top transition-colors sm:min-h-[104px] [&:not(:nth-child(7n))]:border-r ${
                          selected === day ? "bg-sage/12" : "hover:bg-sand/40"
                        } ${inMonth ? "" : "opacity-45"}`}
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[12px] ${
                            day === localDay() ? "bg-ink font-medium text-ivory" : "text-ink"
                          }`}
                        >
                          {number}
                        </span>
                        <span className="hidden w-full flex-col gap-1 sm:flex">
                          {chips.slice(0, 3).map((chip) => (
                            <span key={chip.id} className={`block truncate rounded-md px-1.5 py-0.5 text-[11px] ${CHIP[chip.type]}`}>
                              {chip.text}
                            </span>
                          ))}
                          {chips.length > 3 && (
                            <span className="px-1.5 text-[11px] text-muted-foreground">{chips.length - 3} more</span>
                          )}
                        </span>
                        {chips.length > 0 && (
                          <span className="ml-1 text-[11px] font-semibold text-sage-deep sm:hidden">{chips.length}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              <Card title={dayLabel(selected)}>
                {empty && <Quiet>Nothing planned.</Quiet>}
                {chosen.moves.map((p) => (
                  <ClientLink
                    key={p.id}
                    profile={p}
                    className="mb-2 flex items-center gap-3 rounded-xl bg-champagne-soft/60 px-4 py-3 text-[13px] text-ink"
                  >
                    <Truck className="h-4 w-4 shrink-0 text-sage-deep" /> {p.customer_name} moves
                  </ClientLink>
                ))}
                <ul>
                  {chosen.visits.map((a) => (
                    <AppointmentRow key={a.id} appointment={a} />
                  ))}
                  {chosen.due.map((t) => (
                    <TaskRow key={t.id} task={t} />
                  ))}
                </ul>
              </Card>
            </div>
          );
        }}
      </Loaded>
    </div>
  );
}
