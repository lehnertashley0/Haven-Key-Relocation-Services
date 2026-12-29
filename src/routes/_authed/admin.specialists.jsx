import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import SpecialistFormDialog from "@/components/admin/SpecialistFormDialog";
import { Button } from "@/components/ui/button";
import { listProfiles, listSpecialists } from "@/lib/api";
import { initials } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/specialists")({
  component: AdminSpecialists,
});

function AdminSpecialists() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const { data, loading, reload } = useAsync(async () => {
    const [specialists, profiles] = await Promise.all([listSpecialists(), listProfiles()]);
    return { specialists, profiles };
  }, []);

  const remove = async (specialist) => {
    try {
      await db.entities.Specialist.delete(specialist.id);
      toast.success("Specialist removed");
      setConfirmDelete(null);
      reload();
    } catch {
      toast.error("That specialist could not be removed.");
    }
  };

  if (loading) return <LoadingBlock rows={3} />;

  const specialists = data?.specialists || [];
  const clientCount = (specialist) =>
    (data?.profiles || []).filter(
      (p) => p.specialist_id === specialist.id || p.specialist_name === specialist.name,
    ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Team</p>
          <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
            Relocation specialists
          </h1>
          <p className="mt-2 text-[12.5px] text-muted-foreground">
            {specialists.length} specialists · assign them to clients from the client record
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
          className="shrink-0 rounded-full bg-ink px-5 text-[12.5px] text-ivory"
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add specialist
        </Button>
      </div>

      {specialists.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-sand/30 px-6 py-12 text-center text-[12.5px] text-muted-foreground">
          No specialists yet. Add your first team member so new clients can be assigned.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {specialists.map((specialist) => (
            <article key={specialist.id} className="rounded-2xl border border-border/70 bg-card p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage/15 text-[12px] font-semibold text-sage-deep">
                  {initials(specialist.name)}
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-[17px] leading-tight text-ink">{specialist.name}</p>
                  <p className="text-[11px] text-muted-foreground">{specialist.title || "Relocation specialist"}</p>
                </div>
                <span
                  className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] ${
                    specialist.active === false
                      ? "bg-stone-100 text-stone-500"
                      : "bg-sage/15 text-sage-deep"
                  }`}
                >
                  {specialist.active === false ? "Paused" : "Active"}
                </span>
              </div>

              {specialist.bio && (
                <p className="mt-4 line-clamp-3 text-[12px] leading-relaxed text-muted-foreground">
                  {specialist.bio}
                </p>
              )}

              <div className="mt-4 space-y-1.5 text-[11.5px] text-muted-foreground">
                {specialist.email && (
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> {specialist.email}
                  </p>
                )}
                {specialist.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> {specialist.phone}
                  </p>
                )}
                {specialist.regions?.length > 0 && (
                  <p className="text-[11px]">{specialist.regions.join(" · ")}</p>
                )}
                <p className="pt-1 text-[11px] font-medium text-ink">
                  {clientCount(specialist)} client{clientCount(specialist) === 1 ? "" : "s"}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setEditing(specialist);
                    setDialogOpen(true);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border py-2 text-[11px] font-medium text-ink hover:border-ink/30"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                {confirmDelete === specialist.id ? (
                  <button
                    onClick={() => remove(specialist)}
                    className="rounded-full bg-destructive px-2.5 py-1.5 text-[10.5px] font-medium text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(specialist.id)}
                    className="rounded-full border border-border p-2 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                    aria-label="Remove specialist"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {dialogOpen && (
        <SpecialistFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          specialist={editing}
          onSaved={reload}
        />
      )}
    </div>
  );
}