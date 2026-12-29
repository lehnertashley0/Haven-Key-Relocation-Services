import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import PropertyFormDialog from "@/components/admin/PropertyFormDialog";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import FieldSelect from "@/components/app/FieldSelect";
import { listProperties } from "@/lib/api";
import { money, shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/properties")({
  component: AdminProperties,
});

function AdminProperties() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const { data, loading, reload } = useAsync(() => listProperties(), []);
  const properties = data || [];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesTerm =
        !term || `${p.title} ${p.city} ${p.state} ${p.property_type}`.toLowerCase().includes(term);
      const matchesStatus = status === "all" || p.status === status;
      return matchesTerm && matchesStatus;
    });
  }, [properties, search, status]);

  const toggleStatus = async (property) => {
    const next = property.status === "Published" ? "Draft" : "Published";
    try {
      await db.entities.Property.update(property.id, { status: next });
      toast.success(next === "Published" ? "Published to the library" : "Moved back to draft");
      reload();
    } catch {
      toast.error("Status could not be changed.");
    }
  };

  const remove = async (property) => {
    try {
      await db.entities.Property.delete(property.id);
      toast.success("Property deleted");
      setConfirmDelete(null);
      reload();
    } catch {
      toast.error("That property could not be deleted.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Property library</p>
          <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
            Research library
          </h1>
          <p className="mt-2 text-[12.5px] text-muted-foreground">
            {properties.length} records · {properties.filter((p) => p.status === "Published").length} published
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
          className="shrink-0 rounded-full bg-ink px-5 text-[12.5px] text-ivory"
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add property
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search the library"
            className="h-11 rounded-xl border-border/80 bg-card pl-9 text-[13px]"
          />
        </div>
        <div className="w-full sm:w-48">
          <FieldSelect
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All statuses" },
              { value: "Published", label: "Published" },
              { value: "Draft", label: "Draft" },
              { value: "Archived", label: "Archived" },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingBlock rows={3} />
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-sand/30 px-6 py-12 text-center text-[12.5px] text-muted-foreground">
          No properties match this view. Add one to begin the library.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((property) => (
            <article
              key={property.id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="relative aspect-[4/3] bg-sand">
                {property.photos?.[0] ? (
                  <Image
                    src={property.photos[0]}
                    alt={property.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                    No photo
                  </div>
                )}
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${
                    property.status === "Published"
                      ? "bg-sage-deep text-ivory"
                      : property.status === "Archived"
                        ? "bg-ink/70 text-ivory"
                        : "bg-ivory/95 text-ink"
                  }`}
                >
                  {property.status}
                </span>
                {property.is_sample && (
                  <span className="absolute right-3 top-3 rounded-full bg-champagne px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink">
                    Sample
                  </span>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-heading text-[18px] text-ink">
                    {money(property.price, property.listing_type)}
                  </p>
                  <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    {property.listing_type}
                  </span>
                </div>
                <p className="mt-1 truncate text-[12.5px] font-medium text-ink">{property.title}</p>
                <p className="text-[11.5px] text-muted-foreground">
                  {property.city}, {property.state} · {property.bedrooms} bd · {property.bathrooms} ba
                </p>
                <p className="mt-2 text-[10.5px] text-muted-foreground">
                  Availability checked {shortDate(property.availability_verified_date)}
                </p>

                <div className="mt-4 flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setEditing(property);
                      setDialogOpen(true);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border py-2 text-[11px] font-medium text-ink hover:border-ink/30"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => toggleStatus(property)}
                    className="inline-flex items-center justify-center rounded-full border border-border p-2 text-muted-foreground hover:border-ink/30 hover:text-ink"
                    aria-label={property.status === "Published" ? "Unpublish" : "Publish"}
                  >
                    {property.status === "Published" ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {confirmDelete === property.id ? (
                    <button
                      onClick={() => remove(property)}
                      className="rounded-full bg-destructive px-2.5 py-1.5 text-[10.5px] font-medium text-white"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(property.id)}
                      className="inline-flex items-center justify-center rounded-full border border-border p-2 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                      aria-label="Delete property"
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

      {dialogOpen && (
        <PropertyFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          property={editing}
          onSaved={reload}
        />
      )}
    </div>
  );
}