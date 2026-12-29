import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Download, Mail, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import FieldSelect from "@/components/app/FieldSelect";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { PageHeader, Quiet, QuietButton, Segmented } from "@/components/admin/parts";
import { ClientLink } from "@/components/admin/WorkItems";
import { listContactMessages } from "@/lib/api";
import { downloadCsv, INQUIRY_COLUMNS } from "@/lib/csv";
import { localDay, relativeDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/inquiries")({
  component: AdminInquiries,
});

function AdminInquiries() {
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [status, setShown] = useState("New");
  const { version, refresh: reload, open, profiles } = useWorkspace();
  const navigate = useNavigate();
  const { data, error } = useAsync(() => listContactMessages(), [version]);
  const all = data || [];
  const inquiries = all.filter((inquiry) => status === "all" || inquiry.status === status);

  // The inquiry's own words become the first entry in the new client's activity.
  const makeClient = (inquiry) =>
    open("client", {
      defaults: { customer_name: inquiry.name, customer_email: inquiry.email, phone: inquiry.phone },
      onSaved: async (profile) => {
        await Promise.all([
          db.entities.ClientActivity.create({
            profile_id: profile.id,
            kind: "Note",
            body: `Website inquiry: ${inquiry.message}`,
            author_name: "Contact form",
          }),
          db.entities.ContactMessage.update(inquiry.id, { status: "Replied" }),
        ]).catch(() => toast.error("The client was added, but the inquiry could not be linked."));
        navigate({ to: "/admin/customers/$customerId", params: { customerId: profile.id } });
      },
    });

  const setStatus = async (inquiry, status) => {
    try {
      await db.entities.ContactMessage.update(inquiry.id, { status });
      reload();
    } catch {
      toast.error("Status could not be updated.");
    }
  };

  const remove = async (inquiry) => {
    try {
      await db.entities.ContactMessage.delete(inquiry.id);
      toast.success("Inquiry deleted");
      setConfirmDelete(null);
      reload();
    } catch {
      toast.error("That inquiry could not be deleted.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Inquiries" subtitle="Messages from the website's contact form">
        <Segmented
          label="Show"
          value={status}
          onChange={setShown}
          options={[
            { value: "New", label: "New" },
            { value: "Replied", label: "Replied" },
            { value: "Archived", label: "Archived" },
            { value: "all", label: "All" },
          ]}
        />
        <QuietButton
          icon={Download}
          disabled={!inquiries.length}
          onClick={() => downloadCsv(`inquiries-${localDay()}.csv`, inquiries, INQUIRY_COLUMNS)}
        >
          Export
        </QuietButton>
      </PageHeader>

      {error ? (
        <p className="text-[13px] text-destructive">Inquiries could not load. Refresh the page.</p>
      ) : !data ? (
        <LoadingBlock rows={3} />
      ) : inquiries.length === 0 ? (
        <Quiet>
          {all.length ? "No inquiries in this list." : "No inquiries yet. Contact form messages appear here."}
        </Quiet>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inquiry) => (
            <article key={inquiry.id} className="rounded-2xl border border-border/70 bg-card p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-medium text-ink">{inquiry.name}</p>
                    <a
                      href={`mailto:${inquiry.email}`}
                      className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground hover:text-ink"
                    >
                      <Mail className="h-3 w-3" /> {inquiry.email}
                    </a>
                    {inquiry.phone && (
                      <span className="text-[11.5px] text-muted-foreground">{inquiry.phone}</span>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-ink/80">
                    {inquiry.message}
                  </p>
                  <p className="mt-2 text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    {relativeDate(inquiry.created_date)}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <ClientAction inquiry={inquiry} profiles={profiles} onAdd={makeClient} />
                  <div className="w-32">
                    <FieldSelect
                      value={inquiry.status || "New"}
                      onChange={(value) => setStatus(inquiry, value)}
                      options={["New", "Replied", "Archived"]}
                    />
                  </div>
                  {confirmDelete === inquiry.id ? (
                    <button
                      onClick={() => remove(inquiry)}
                      className="rounded-full bg-destructive px-2.5 py-1.5 text-[10.5px] font-medium text-white"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(inquiry.id)}
                      className="rounded-full border border-border p-2 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                      aria-label="Delete inquiry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function ClientAction({ inquiry, profiles, onAdd }) {
  const profile = profiles.find((p) => p.customer_email === inquiry.email.trim().toLowerCase());
  if (profile) {
    return (
      <ClientLink profile={profile} className="px-2 text-[12.5px] font-medium text-ink underline underline-offset-2">
        Open client
      </ClientLink>
    );
  }
  return (
    <QuietButton icon={UserPlus} onClick={() => onAdd(inquiry)}>
      Make client
    </QuietButton>
  );
}
