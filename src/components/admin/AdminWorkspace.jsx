import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";
import { db } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import FormDialog from "@/components/admin/FormDialog";
import PropertyFormDialog from "@/components/admin/PropertyFormDialog";
import {
  listContactMessages,
  listOpenTasks,
  listProfiles,
  listRecentMessages,
  listSpecialists,
} from "@/lib/api";
import {
  ACTIVITY_KINDS,
  APPOINTMENT_KINDS,
  APPOINTMENT_STATUSES,
  PARTNER_CATEGORIES,
  TASK_PRIORITIES,
} from "@/lib/adminOptions";
import { localDay } from "@/lib/format";

const WorkspaceContext = createContext(null);

/**
 * Shared by every admin page: the client and specialist lists, the sidebar counts, and
 * `open(kind, { record, defaults, onSaved })`, which shows the form for a task, appointment,
 * client, partner, activity or property. `refresh()` reloads whatever is on screen;
 * pages load their data with `version` as a dependency.
 */
export const useWorkspace = () => useContext(WorkspaceContext);

const isoFromLocal = (day, time) => new Date(`${day}T${time || "09:00"}`).toISOString();

function localTime(date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function buildForms({ profiles, specialists, user }) {
  const clientField = {
    name: "profile_id", label: "Client", type: "select", none: "No client",
    options: profiles.map((p) => ({ value: p.id, label: p.customer_name })),
  };
  const specialistField = {
    name: "specialist_id", label: "Specialist", type: "select", none: "Anyone",
    options: specialists.map((s) => ({ value: s.id, label: s.name })),
  };

  return {
    task: {
      noun: "task",
      entity: db.entities.Task,
      description: "Tasks are private to your team.",
      defaults: { priority: "Normal" },
      fields: [
        { name: "title", label: "What needs doing?", full: true, required: true, maxLength: 300, placeholder: "Call the landlord about parking" },
        { name: "due_date", label: "Due date", type: "date" },
        { name: "priority", label: "Priority", type: "select", options: TASK_PRIORITIES },
        clientField,
        specialistField,
        { name: "details", label: "Details", type: "textarea" },
      ],
    },
    appointment: {
      noun: "appointment",
      entity: db.entities.Appointment,
      description: "Appointments are private to your team. Tell the client the time in a message.",
      defaults: { kind: "Call", day: localDay(), time: "10:00", duration_minutes: 30, status: "Scheduled" },
      fromRecord: (record) => ({
        ...record,
        day: localDay(new Date(record.starts_at)),
        time: localTime(new Date(record.starts_at)),
      }),
      toRecord: ({ day, time, duration_minutes, ...rest }) => ({
        ...rest,
        starts_at: isoFromLocal(day, time),
        duration_minutes: duration_minutes || 30,
      }),
      fields: [
        { name: "title", label: "Title", full: true, required: true, maxLength: 300, placeholder: "Tour of 12 Oak Street" },
        { name: "kind", label: "Type", type: "select", options: APPOINTMENT_KINDS },
        { name: "status", label: "Status", type: "select", options: APPOINTMENT_STATUSES },
        { name: "day", label: "Date", type: "date", required: true },
        { name: "time", label: "Time", type: "time", required: true },
        { name: "duration_minutes", label: "Length in minutes", type: "number", min: 5, step: 5 },
        { name: "location", label: "Place or link", placeholder: "Address, phone or video link" },
        clientField,
        specialistField,
        { name: "notes", label: "Notes", type: "textarea" },
      ],
    },
    client: {
      noun: "client",
      entity: db.entities.RelocationProfile,
      description: "Clients who register with this email see their own dashboard. Your notes stay private.",
      defaults: { move_type: "Rent" },
      toRecord: ({ customer_email, ...values }, record) => {
        if (record) return values;
        const email = customer_email.toLowerCase();
        if (profiles.some((p) => p.customer_email === email)) {
          throw new Error("You already have a client with that email.");
        }
        return { ...values, customer_email: email, stage: "New profile", profile_complete: false };
      },
      fields: (record) => [
        { name: "customer_name", label: "Full name", required: true },
        { name: "customer_email", label: "Email", type: "email", required: true, disabled: !!record },
        { name: "phone", label: "Phone", type: "tel" },
        { name: "relocation_date", label: "Move date", type: "date" },
        { name: "current_city", label: "Moving from: city" },
        { name: "current_state", label: "Moving from: state" },
        { name: "destination_city", label: "Moving to: city" },
        { name: "destination_state", label: "Moving to: state" },
        { name: "move_type", label: "Looking to", type: "select", options: ["Rent", "Buy"] },
        { name: "max_budget", label: "Maximum budget", type: "number", min: 0 },
        { name: "bedrooms", label: "Bedrooms", type: "number", min: 0, step: 1 },
        { name: "bathrooms", label: "Bathrooms", type: "number", min: 0, step: 0.5 },
        { name: "additional_preferences", label: "Preferences", type: "textarea" },
      ],
    },
    partner: {
      noun: "partner",
      entity: db.entities.Partner,
      description: "Your trusted movers, lenders, agents and other contacts. Only your team sees them.",
      defaults: { category: "Moving company" },
      fields: [
        { name: "name", label: "Business name", required: true, maxLength: 300 },
        { name: "category", label: "Category", type: "select", options: PARTNER_CATEGORIES },
        { name: "contact_name", label: "Contact person" },
        { name: "phone", label: "Phone", type: "tel" },
        { name: "email", label: "Email", type: "email" },
        { name: "website", label: "Website", placeholder: "https://" },
        { name: "service_area", label: "Area they cover", full: true, placeholder: "North Carolina, or nationwide" },
        { name: "notes", label: "Notes", type: "textarea" },
        { name: "preferred", label: "Preferred partner", type: "switch" },
      ],
    },
    activity: {
      noun: "activity",
      entity: db.entities.ClientActivity,
      description: "Keep a dated record of what happened. The client never sees this.",
      defaults: { kind: "Note" },
      toRecord: (values, record) =>
        record ? values : { ...values, author_name: user?.full_name || user?.email || "" },
      fields: [
        { name: "kind", label: "Type", type: "select", full: true, options: ACTIVITY_KINDS },
        { name: "body", label: "What happened?", type: "textarea", rows: 5, required: true, maxLength: 10000 },
      ],
    },
  };
}

export function WorkspaceProvider({ children }) {
  const { user } = useAuth();
  const [version, setVersion] = useState(0);
  const [dialog, setDialog] = useState(null);

  const { data, error } = useAsync(async () => {
    const [profiles, specialists, tasks, inquiries, messages] = await Promise.all([
      listProfiles(),
      listSpecialists(),
      listOpenTasks(),
      listContactMessages(),
      listRecentMessages(300),
    ]);
    const today = localDay();
    return {
      profiles,
      specialists,
      counts: {
        tasks: tasks.filter((t) => t.due_date && t.due_date <= today).length,
        inquiries: inquiries.filter((i) => i.status === "New").length,
        messages: messages.filter((m) => m.sender_role === "Customer" && !m.read).length,
      },
    };
  }, [version]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const open = useCallback((kind, options = {}) => setDialog({ kind, ...options }), []);
  const close = useCallback(() => setDialog(null), []);

  const profiles = useMemo(() => data?.profiles ?? [], [data]);
  const specialists = useMemo(() => data?.specialists ?? [], [data]);

  const setTaskDone = useCallback(
    async (task, done) => {
      try {
        await db.entities.Task.update(task.id, {
          status: done ? "Done" : "Open",
          completed_at: done ? new Date().toISOString() : null,
        });
        refresh();
      } catch {
        toast.error("That task could not be updated.");
      }
    },
    [refresh],
  );

  const value = useMemo(
    () => ({
      version,
      refresh,
      open,
      setTaskDone,
      profiles,
      specialists,
      loadError: error,
      counts: data?.counts ?? {},
      clientName: (id) => profiles.find((p) => p.id === id)?.customer_name,
      specialistName: (id) => specialists.find((s) => s.id === id)?.name,
    }),
    [version, refresh, open, setTaskDone, profiles, specialists, data, error],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
      {dialog?.kind === "property" && (
        <PropertyFormDialog open property={dialog.record || null} onOpenChange={close} onSaved={refresh} />
      )}
      {dialog && dialog.kind !== "property" && (
        <RecordDialog
          {...dialog}
          form={buildForms({ profiles, specialists, user })[dialog.kind]}
          onClose={close}
          refresh={refresh}
        />
      )}
    </WorkspaceContext.Provider>
  );
}

function RecordDialog({ form, record, defaults, onSaved, onClose, refresh, kind }) {
  const { noun, entity, fromRecord, toRecord } = form;
  const fields = typeof form.fields === "function" ? form.fields(record) : form.fields;
  const article = /^[aeiou]/.test(noun) ? "an" : "a";

  return (
    <FormDialog
      title={record ? `Edit ${noun}` : `Add ${article} ${noun}`}
      description={form.description}
      fields={fields}
      initial={record ? (fromRecord ? fromRecord(record) : record) : { ...form.defaults, ...defaults }}
      onClose={onClose}
      onSubmit={async (values) => {
        // Links the page supplied, such as the client an activity belongs to, have no field.
        const payload = record ? values : { ...defaults, ...values };
        const row = toRecord ? toRecord(payload, record) : payload;
        const saved = record ? await entity.update(record.id, row) : await entity.create(row);
        toast.success(record ? "Saved" : `${noun[0].toUpperCase()}${noun.slice(1)} added`);
        refresh();
        await onSaved?.(saved);
      }}
      onDelete={
        record && kind !== "client"
          ? async () => {
              await entity.delete(record.id);
              toast.success("Deleted");
              refresh();
            }
          : undefined
      }
    />
  );
}
