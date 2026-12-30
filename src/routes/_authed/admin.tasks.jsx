import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import useAsync from "@/hooks/useAsync";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { Card, Loaded, PageHeader, PrimaryButton, Quiet, Segmented } from "@/components/admin/parts";
import { byDueDate, TaskRow } from "@/components/admin/WorkItems";
import FieldSelect from "@/components/app/FieldSelect";
import { listDoneTasks, listOpenTasks } from "@/lib/api";
import { addDays, localDay } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/tasks")({
  component: AdminTasks,
});

function groupByDue(tasks) {
  const today = localDay();
  const week = addDays(today, 7);
  const groups = [
    ["Overdue", (t) => t.due_date && t.due_date < today],
    ["Today", (t) => t.due_date === today],
    ["Next 7 days", (t) => t.due_date > today && t.due_date <= week],
    ["Later", (t) => t.due_date > week],
    ["No due date", (t) => !t.due_date],
  ];
  return groups
    .map(([title, matches]) => ({ title, tasks: tasks.filter(matches).sort(byDueDate) }))
    .filter((group) => group.tasks.length);
}

function AdminTasks() {
  const { version, refresh, open, specialists } = useWorkspace();
  const [view, setView] = useState("Open");
  const [specialist, setSpecialist] = useState("all");
  const state = useAsync(async () => {
    const [openTasks, done] = await Promise.all([listOpenTasks(), listDoneTasks()]);
    return { Open: openTasks, Done: done };
  }, [version]);

  return (
    <div className="space-y-6">
      <PageHeader title="Tasks" subtitle="Everything your team needs to do, for clients and the business">
        <Segmented
          label="Show"
          value={view}
          onChange={setView}
          options={[
            { value: "Open", label: "To do" },
            { value: "Done", label: "Done" },
          ]}
        />
        <div className="w-44 [&_button]:h-10 [&_button]:rounded-full [&_button]:bg-card">
          <FieldSelect
            value={specialist}
            onChange={setSpecialist}
            options={[{ value: "all", label: "Everyone" }, ...specialists.map((s) => ({ value: s.id, label: s.name }))]}
          />
        </div>
        <PrimaryButton icon={Plus} onClick={() => open("task")}>
          Add task
        </PrimaryButton>
      </PageHeader>

      <Loaded {...state} reload={refresh}>
        {(data) => {
          const tasks = data[view].filter((t) => specialist === "all" || t.specialist_id === specialist);
          if (!tasks.length) {
            return <Quiet>{view === "Done" ? "Finished tasks appear here." : "Nothing to do. Add a task to get started."}</Quiet>;
          }
          const groups = view === "Done" ? [{ title: "Recently finished", tasks }] : groupByDue(tasks);
          return groups.map((group) => (
            <Card key={group.title} title={`${group.title} (${group.tasks.length})`}>
              <ul>
                {group.tasks.map((task) => (
                  <TaskRow key={task.id} task={task} />
                ))}
              </ul>
            </Card>
          ));
        }}
      </Loaded>
    </div>
  );
}
