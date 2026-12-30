import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import MessageThread from "@/components/messaging/MessageThread";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import AddFromLink from "@/components/admin/AddFromLink";
import ActivityLog from "@/components/admin/client/ActivityLog";
import ClientLinkCard from "@/components/admin/client/ClientLinkCard";
import ClientPlan from "@/components/admin/client/ClientPlan";
import { Card, Loaded, PrimaryButton, Quiet, QuietButton } from "@/components/admin/parts";
import SavedReplies from "@/components/admin/SavedReplies";
import AssignPropertyDialog from "@/components/admin/AssignPropertyDialog";
import FieldSelect from "@/components/app/FieldSelect";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getProfileById,
  listActivitiesFor,
  listAppointmentsFor,
  getPropertyIndex,
  listMessagesFor,
  listProperties,
  listRecommendationsFor,
  listSpecialists,
  listTasksFor,
} from "@/lib/api";
import { budgetLabel, money, placeLabel, shortDate, STAGES } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/customers_/$customerId")({
  component: AdminCustomerDetail,
});

const FIELDS = [
  ["Phone", "phone"],
  ["Moving from", (p) => placeLabel(p.current_city, p.current_state)],
  ["Moving to", (p) => placeLabel(p.destination_city, p.destination_state)],
  ["Preferred ZIPs", "preferred_zip_codes"],
  ["Move date", (p) => (p.relocation_date ? shortDate(p.relocation_date) : "—")],
  ["Looking to", "move_type"],
  ["Budget", (p) => budgetLabel(p)],
  ["Bedrooms", "bedrooms"],
  ["Bathrooms", "bathrooms"],
  ["Property type", "property_type"],
  ["Square footage", (p) => (p.min_sqft ? `${p.min_sqft}+ sq ft` : "—")],
  ["Pets", (p) => (p.has_pets ? p.pet_details || "Yes" : "None")],
  ["Parking", "parking_requirements"],
  ["Neighborhoods", "desired_neighborhoods"],
  ["Additional", "additional_preferences"],
];

function value(profile, key) {
  if (typeof key === "function") return key(profile) || "—";
  const raw = profile?.[key];
  if (raw === undefined || raw === null || raw === "") return "—";
  return raw;
}

function AdminCustomerDetail() {
  const { customerId } = Route.useParams();
  const { version, refresh: reload, open } = useWorkspace();
  const [notes, setNotes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [tab, setTab] = useState("overview");
  const marked = useRef(false);

  const { data, error } = useAsync(async () => {
    const profile = await getProfileById(customerId);
    const [
      recommendations, propertyIndex, messages, specialists, properties, tasks, appointments, activities,
    ] = await Promise.all([
      listRecommendationsFor(profile.customer_email),
      getPropertyIndex(),
      listMessagesFor(profile.customer_email),
      listSpecialists(),
      listProperties({ status: "Published" }),
      listTasksFor(customerId),
      listAppointmentsFor(customerId),
      listActivitiesFor(customerId),
    ]);
    return {
      profile, recommendations, propertyIndex, messages, specialists, properties, tasks, appointments, activities,
    };
  }, [customerId, version]);

  useEffect(() => {
    if (tab !== "messages" || marked.current || !data?.messages?.length) return;
    const unread = data.messages.filter((m) => m.sender_role === "Customer" && !m.read);
    if (!unread.length) return;
    marked.current = true;
    Promise.all(unread.map((m) => db.entities.Message.update(m.id, { read: true })))
      .then(reload)
      .catch(() => {});
  }, [data?.messages, tab, reload]);

  const patchProfile = async (patch, message) => {
    setBusy(true);
    try {
      await db.entities.RelocationProfile.update(data.profile.id, patch);
      if (message) toast.success(message);
      reload();
    } catch {
      toast.error("That change could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  const assignSpecialist = async (specialistId) => {
    const specialist = (data?.specialists || []).find((s) => s.id === specialistId);
    await patchProfile(
      { specialist_id: specialistId, specialist_name: specialist?.name || "" },
      `${specialist?.name || "Specialist"} assigned`,
    );
    if (specialist) {
      await db.entities.Notification
        .create({
          customer_email: data.profile.customer_email,
          title: `${specialist.name} is your relocation specialist`,
          body: "They will introduce themselves in your messages shortly.",
          type: "Status",
          read: false,
          link: "/dashboard/messages",
        })
        .catch(() => {});
    }
  };

  const send = async (body) => {
    setSending(true);
    try {
      await db.entities.Message.create({
        customer_email: data.profile.customer_email,
        customer_name: data.profile.customer_name,
        sender_role: "Specialist",
        sender_name: data.profile.specialist_name || "Haven & Key team",
        body,
        read: false,
      });
      reload();
    } catch {
      toast.error("The message did not send.");
    } finally {
      setSending(false);
    }
  };

  const removeRecommendation = async (recommendation) => {
    try {
      await db.entities.Recommendation.delete(recommendation.id);
      toast.success("Recommendation removed");
      setRemoving(null);
      reload();
    } catch {
      toast.error("That recommendation could not be removed.");
    }
  };

  if (!data) {
    return error?.status === 406 || error?.status === 404 ? (
      <Quiet>This client record could not be found.</Quiet>
    ) : (
      <Loaded data={data} error={error} reload={reload} rows={4} />
    );
  }

  const {
    profile, recommendations, propertyIndex, messages, specialists, properties, tasks, appointments, activities,
  } = data;
  const openTasks = tasks.filter((t) => t.status === "Open").length;
  const unread = messages.filter((m) => m.sender_role === "Customer" && !m.read).length;
  const tabs = [
    ["overview", "Overview"],
    ["plan", "Tasks and dates", openTasks],
    ["homes", "Homes", recommendations.length],
    ["messages", "Messages", unread],
    ["activity", "Activity"],
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/admin/customers"
        className="inline-flex items-center gap-2 text-[12.5px] font-medium text-muted-foreground hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All clients
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[30px] font-light leading-tight text-ink">{profile.customer_name}</h1>
          <p className="mt-1.5 flex flex-wrap gap-x-4 text-[13px] text-muted-foreground">
            <a href={`mailto:${profile.customer_email}`} className="hover:text-ink">{profile.customer_email}</a>
            {profile.phone && (
              <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} className="hover:text-ink">{profile.phone}</a>
            )}
            {profile.relocation_date && <span>Moves {shortDate(profile.relocation_date)}</span>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-48 [&_button]:h-10 [&_button]:rounded-full [&_button]:bg-card">
            <FieldSelect
              value={profile.stage || "New profile"}
              onChange={(value) => value !== profile.stage && patchProfile({ stage: value }, "Stage updated")}
              options={STAGES}
            />
          </div>
          <PrimaryButton icon={Plus} onClick={() => setAssignOpen(true)}>
            Recommend property
          </PrimaryButton>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="no-scrollbar flex h-auto w-full justify-start gap-6 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
          {tabs.map(([key, label, count]) => (
            <TabsTrigger
              key={key}
              value={key}
              className="rounded-none border-b-2 border-transparent px-0 pb-3 pt-1 text-[13.5px] data-[state=active]:border-ink data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              {label}
              {count > 0 && <span className="ml-1.5 text-muted-foreground">{count}</span>}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Card
              title="Relocation profile"
              action={
                <QuietButton icon={Pencil} onClick={() => open("client", { record: profile })}>
                  Edit
                </QuietButton>
              }
            >
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {FIELDS.map(([label, key]) => (
                  <div key={label}>
                    <dt className="text-[12px] text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 text-[13.5px] leading-relaxed text-ink">{value(profile, key)}</dd>
                  </div>
                ))}
              </dl>
            </Card>

            <div className="space-y-6">
              <Card title="Specialist">
                <FieldSelect
                  value={profile.specialist_id || ""}
                  onChange={assignSpecialist}
                  placeholder="Unassigned"
                  options={specialists.map((s) => ({ value: s.id, label: s.name }))}
                />
                <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                  Assigning notifies the client in their dashboard.
                </p>
              </Card>

              <Card title="Private notes">
                <Textarea
                  value={notes ?? profile.admin_notes ?? ""}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={6}
                  aria-label="Private notes"
                  placeholder="Anything the team should know. The client never sees this."
                  className="text-[13px]"
                />
                <Button
                  onClick={() => patchProfile({ admin_notes: notes }, "Notes saved")}
                  disabled={busy || notes === null || notes === (profile.admin_notes ?? "")}
                  className="mt-3 w-full rounded-full bg-ink text-[13px] text-ivory"
                >
                  Save notes
                </Button>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="plan" className="mt-6">
          <ClientPlan profile={profile} tasks={tasks} appointments={appointments} />
        </TabsContent>

        <TabsContent value="homes" className="mt-6 space-y-6">
          <Card title="Add a home you found">
            <AddFromLink clientId={profile.id} />
          </Card>
          <ClientLinkCard profileId={profile.id} version={version} />
          <Card
            title="Recommended homes"
            action={
              <QuietButton icon={Plus} onClick={() => setAssignOpen(true)}>
                Add
              </QuietButton>
            }
          >
            {recommendations.length === 0 ? (
              <Quiet>Nothing recommended yet. Add a published property to start this client's shortlist.</Quiet>
            ) : (
            <ul className="space-y-3">
              {recommendations.map((rec) => {
                const property = propertyIndex?.[rec.property_id];
                return (
                  <li
                    key={rec.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border/70 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium text-ink">
                        {property?.title || "Property removed"}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {property
                          ? `${property.city}, ${property.state} · ${money(property.price, property.listing_type)}`
                          : "No longer in the library"}
                      </p>
                      <span className="mt-1.5 inline-block rounded-full bg-sand px-2 py-0.5 text-[10px] font-medium text-sage-deep">
                        {rec.status}
                      </span>
                    </div>
                    {removing === rec.id ? (
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          onClick={() => removeRecommendation(rec)}
                          className="rounded-full bg-destructive px-2.5 py-1 text-[10.5px] font-medium text-white"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setRemoving(null)}
                          className="rounded-full border border-border px-2.5 py-1 text-[10.5px]"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRemoving(rec.id)}
                        className="shrink-0 rounded-full border border-border p-1.5 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                        aria-label="Remove recommendation"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="messages" className="mt-6">
          <MessageThread
            messages={messages}
            viewerRole="Specialist"
            onSend={send}
            sending={sending}
            emptyText="No messages yet. Introduce yourself and confirm the client's priorities."
            tools={(setDraft) => <SavedReplies customerName={profile.customer_name} onPick={setDraft} />}
          />
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <ActivityLog
            profile={profile}
            activities={activities}
            recommendations={recommendations}
            propertyIndex={propertyIndex}
          />
        </TabsContent>
      </Tabs>

      <AssignPropertyDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        profile={profile}
        properties={properties}
        assignedIds={recommendations.map((r) => r.property_id)}
        specialistName={profile.specialist_name}
        onDone={reload}
      />
    </div>
  );
}
