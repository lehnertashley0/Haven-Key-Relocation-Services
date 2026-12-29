import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2, Mail } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import FieldSelect from "@/components/app/FieldSelect";
import { listContactMessages } from "@/lib/api";
import { relativeDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/inquiries")({
  component: AdminInquiries,
});

function AdminInquiries() {
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { data, loading, reload } = useAsync(() => listContactMessages(), []);
  const inquiries = data || [];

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
      <div>
        <p className="eyebrow">Inbox</p>
        <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
          Website inquiries
        </h1>
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          {inquiries.length} submissions from the contact form
        </p>
      </div>

      {loading ? (
        <LoadingBlock rows={3} />
      ) : inquiries.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-sand/30 px-6 py-12 text-center text-[12.5px] text-muted-foreground">
          No inquiries yet. Contact form submissions appear here.
        </p>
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

                <div className="flex shrink-0 items-center gap-2">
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