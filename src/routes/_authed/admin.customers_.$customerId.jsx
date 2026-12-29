import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Plus, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import MessageThread from "@/components/messaging/MessageThread";
import AssignPropertyDialog from "@/components/admin/AssignPropertyDialog";
import FieldSelect from "@/components/app/FieldSelect";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  getProfileById,
  getPropertyIndex,
  listMessagesFor,
  listProperties,
  listRecommendationsFor,
  listSpecialists,
} from "@/lib/api";
import { budgetLabel, money, shortDate, STAGES } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/customers_/$customerId")({
  component: AdminCustomerDetail,
});

const FIELDS = [
  ["Phone", "phone"],
  ["Moving from", (p) => [p.current_city, p.current_state].filter(Boolean).join(", ")],
  ["Moving to", (p) => [p.destination_city, p.destination_state].filter(Boolean).join(", ")],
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
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [removing, setRemoving] = useState(null);
  const marked = useRef(false);

  const { data, loading, reload } = useAsync(async () => {
    const profile = await getProfileById(customerId);
    const [recommendations, propertyIndex, messages, specialists, properties] = await Promise.all([
      listRecommendationsFor(profile.customer_email),
      getPropertyIndex(),
      listMessagesFor(profile.customer_email),
      listSpecialists(),
      listProperties({ status: "Published" }),
    ]);
    return { profile, recommendations, propertyIndex, messages, specialists, properties };
  }, [customerId]);

  useEffect(() => {
    if (data?.profile && notes === "") setNotes(data.profile.admin_notes || "");
  }, [data?.profile]);

  useEffect(() => {
    if (marked.current || !data?.messages?.length) return;
    const unread = data.messages.filter((m) => m.sender_role === "Customer" && !m.read);
    if (!unread.length) return;
    marked.current = true;
    Promise.all(unread.map((m) => db.entities.Message.update(m.id, { read: true }))).catch(() => {});
  }, [data?.messages]);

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

  if (loading) return <LoadingBlock rows={4} />;
  if (!data?.profile) {
    return <p className="text-[13px] text-muted-foreground">This client record could not be found.</p>;
  }

  const { profile, recommendations, propertyIndex, messages, specialists, properties } = data;

  return (
    <div className="space-y-7">
      <Link
        to="/admin/customers"
        className="inline-flex items-center gap-2 text-[12px] font-medium text-muted-foreground hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All clients
      </Link>

      <div className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[30px] font-light leading-tight text-ink">{profile.customer_name}</h1>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            {profile.customer_email}
            {profile.phone ? ` · ${profile.phone}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <FieldSelect
              value={profile.stage || "New profile"}
              onChange={(value) => patchProfile({ stage: value }, "Stage updated")}
              options={STAGES}
            />
          </div>
          <Button
            onClick={() => setAssignOpen(true)}
            className="rounded-full bg-ink px-5 text-[12px] text-ivory"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Recommend property
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border/70 bg-card p-6">
            <h2 className="font-heading text-[18px] text-ink">Relocation profile</h2>
            <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {FIELDS.map(([label, key]) => (
                <div key={label}>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {label}
                  </dt>
                  <dd className="mt-1 text-[12.5px] leading-relaxed text-ink">{value(profile, key)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-2xl border border-border/70 bg-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-[18px] text-ink">
                Recommendations ({recommendations.length})
              </h2>
              <button
                onClick={() => setAssignOpen(true)}
                className="text-[11.5px] font-medium text-muted-foreground hover:text-ink"
              >
                Add
              </button>
            </div>

            {recommendations.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-border bg-sand/30 px-4 py-8 text-center text-[12px] text-muted-foreground">
                Nothing recommended yet. Add a published property to start this client's shortlist.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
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
          </section>

          <section>
            <h2 className="mb-3 font-heading text-[18px] text-ink">Conversation</h2>
            <MessageThread
              messages={messages}
              viewerRole="Specialist"
              onSend={send}
              sending={sending}
              emptyText="No messages yet. Introduce yourself and confirm the client's priorities."
            />
          </section>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-border/70 bg-card p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Assigned specialist
            </p>
            <div className="mt-3">
              <FieldSelect
                value={profile.specialist_id || ""}
                onChange={assignSpecialist}
                placeholder="Unassigned"
                options={(specialists || []).map((s) => ({ value: s.id, label: s.name }))}
              />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Assigning notifies the client in their dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Internal notes
            </p>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              placeholder="Market notes, calls made, next steps…"
              className="mt-3 text-[12.5px]"
            />
            <Button
              onClick={() => patchProfile({ admin_notes: notes }, "Notes saved")}
              disabled={busy}
              className="mt-3 w-full rounded-full bg-ink text-[12px] text-ivory"
            >
              Save notes
            </Button>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card p-6">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" /> Delivery
            </p>
            <div className="mt-3 space-y-2 text-[12px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Properties delivered</span>
                <span className="font-medium text-ink">{recommendations.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Saved by client</span>
                <span className="font-medium text-ink">
                  {recommendations.filter((r) => r.status === "Saved").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Interested</span>
                <span className="font-medium text-ink">
                  {recommendations.filter((r) => r.status === "Interested").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Profile updated</span>
                <span className="font-medium text-ink">{shortDate(profile.updated_date)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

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