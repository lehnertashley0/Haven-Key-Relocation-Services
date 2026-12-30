import { useState } from "react";
import { CalendarPlus, ListChecks, Plus } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { Card, Quiet, QuietButton } from "@/components/admin/parts";
import { AppointmentRow, byDueDate, TaskRow } from "@/components/admin/WorkItems";
import { MOVE_CHECKLIST } from "@/lib/adminOptions";
import { addDays, localDay } from "@/lib/format";

/** The checklist is worked back from the move date. A step already in the past is due today. */
function checklistFor(profile) {
  const today = localDay();
  return MOVE_CHECKLIST.map(({ title, days, priority = "Normal" }) => {
    const day = profile.relocation_date && addDays(profile.relocation_date, days);
    return {
      title,
      priority,
      status: "Open",
      due_date: day ? (day < today ? today : day) : "",
      profile_id: profile.id,
      specialist_id: profile.specialist_id || null,
    };
  });
}

export default function ClientPlan({ profile, tasks, appointments }) {
  const { open, refresh } = useWorkspace();
  const [adding, setAdding] = useState(false);
  const defaults = { profile_id: profile.id, specialist_id: profile.specialist_id };
  const todo = tasks.filter((t) => t.status === "Open").sort(byDueDate);
  const done = tasks.filter((t) => t.status === "Done");
  const hasChecklist = MOVE_CHECKLIST.some((step) => tasks.some((t) => t.title === step.title));

  const addChecklist = async () => {
    setAdding(true);
    try {
      await Promise.all(checklistFor(profile).map((task) => db.entities.Task.create(task)));
      toast.success("Move checklist added");
    } catch {
      toast.error("Some checklist steps could not be added.");
    }
    setAdding(false);
    refresh();
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card
        title="Tasks"
        action={
          <QuietButton icon={Plus} onClick={() => open("task", { defaults })}>
            Add task
          </QuietButton>
        }
      >
        {!hasChecklist && (
          <div className="mb-3 rounded-xl bg-sage/10 px-4 py-4">
            <p className="text-[13px] leading-relaxed text-ink">
              Add the standard move checklist: {MOVE_CHECKLIST.length} steps
              {profile.relocation_date
                ? ", dated around this client's move."
                : ". Set a move date first if you want due dates filled in."}
            </p>
            <div className="mt-3">
              <QuietButton icon={ListChecks} disabled={adding} onClick={addChecklist}>
                {adding ? "Adding…" : "Add move checklist"}
              </QuietButton>
            </div>
          </div>
        )}
        <ul>
          {[...todo, ...done].map((task) => (
            <TaskRow key={task.id} task={task} showClient={false} />
          ))}
        </ul>

      </Card>

      <Card
        title="Appointments"
        action={
          <QuietButton icon={CalendarPlus} onClick={() => open("appointment", { defaults })}>
            Schedule
          </QuietButton>
        }
      >
        {appointments.length ? (
          <ul>
            {appointments.map((a) => (
              <AppointmentRow key={a.id} appointment={a} showDay showClient={false} />
            ))}
          </ul>
        ) : (
          <Quiet>No appointments yet. Schedule a call or a home tour.</Quiet>
        )}
      </Card>
    </div>
  );
}
