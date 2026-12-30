import { Link } from "@tanstack/react-router";
import { Check, Flag, MapPin } from "lucide-react";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { dayLabel, localDay, timeOfDay } from "@/lib/format";

/** Overdue and dated tasks first, in date order; undated ones last. */
export function byDueDate(a, b) {
  return (a.due_date || "9999").localeCompare(b.due_date || "9999");
}

export function TaskRow({ task, showClient = true }) {
  const { open, setTaskDone, clientName, specialistName } = useWorkspace();
  const done = task.status === "Done";
  const overdue = !done && task.due_date && task.due_date < localDay();
  const client = showClient && clientName(task.profile_id);
  const specialist = specialistName(task.specialist_id);

  return (
    <li className="flex items-start gap-3 border-b border-border/60 py-3 last:border-b-0">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`Mark "${task.title}" ${done ? "not done" : "done"}`}
        onClick={() => setTaskDone(task, !done)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
          done ? "border-sage-deep bg-sage-deep text-ivory" : "border-ink/30 hover:border-sage-deep hover:bg-sage/15"
        }`}
      >
        {done && <Check className="h-3 w-3" strokeWidth={3} />}
      </button>
      <button type="button" onClick={() => open("task", { record: task })} className="min-w-0 flex-1 text-left">
        <span className={`block text-[13.5px] ${done ? "text-muted-foreground line-through" : "text-ink"}`}>
          {task.title}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted-foreground">
          {task.due_date && (
            <span className={overdue ? "font-medium text-destructive" : ""}>
              {overdue ? `Overdue, ${dayLabel(task.due_date)}` : dayLabel(task.due_date)}
            </span>
          )}
          {client && <span>{client}</span>}
          {specialist && <span>{specialist}</span>}
        </span>
      </button>
      {task.priority === "High" && !done && (
        <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-champagne-soft px-2 py-0.5 text-[11px] font-medium text-ink">
          <Flag className="h-3 w-3" /> High
        </span>
      )}
    </li>
  );
}

export function AppointmentRow({ appointment, showDay = false, showClient = true }) {
  const { open, clientName } = useWorkspace();
  const client = showClient && clientName(appointment.profile_id);
  const off = appointment.status !== "Scheduled";

  return (
    <li className="border-b border-border/60 last:border-b-0">
      <button
        type="button"
        onClick={() => open("appointment", { record: appointment })}
        className="flex w-full items-start gap-4 py-3 text-left"
      >
        <span className="w-[86px] shrink-0 text-[12.5px] font-medium text-sage-deep">
          {showDay && <span className="block">{dayLabel(localDay(new Date(appointment.starts_at)))}</span>}
          {timeOfDay(appointment.starts_at)}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={`block text-[13.5px] ${appointment.status === "Cancelled" ? "text-muted-foreground line-through" : "text-ink"}`}
          >
            {appointment.title}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted-foreground">
            <span>{appointment.kind}</span>
            {client && <span>{client}</span>}
            {appointment.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {appointment.location}
              </span>
            )}
            {off && <span className="font-medium">{appointment.status}</span>}
          </span>
        </span>
      </button>
    </li>
  );
}

export function ClientLink({ profile, children, className }) {
  return (
    <Link to="/admin/customers/$customerId" params={{ customerId: profile.id }} className={className}>
      {children}
    </Link>
  );
}
