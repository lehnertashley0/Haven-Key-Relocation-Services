import { useMemo, useState } from "react";
import { toast } from "sonner";
import { db } from "@/api/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { money } from "@/lib/format";

export default function AssignPropertyDialog({
  open,
  onOpenChange,
  profile,
  properties,
  assignedIds,
  specialistName,
  onDone,
}) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const moveType = profile?.move_type;

  const available = useMemo(() => {
    const term = search.trim().toLowerCase();
    return properties
      .filter((p) => (moveType ? p.listing_type === moveType : true))
      .filter((p) => !assignedIds.includes(p.id))
      .filter(
        (p) =>
          !term ||
          `${p.title} ${p.city} ${p.state} ${p.property_type}`.toLowerCase().includes(term),
      )
      .slice(0, 40);
  }, [properties, assignedIds, search, moveType]);

  const assign = async () => {
    if (!selected) return;
    setSaving(true);
    setError("");
    try {
      await db.entities.Recommendation.create({
        property_id: selected.id,
        customer_email: profile.customer_email,
        customer_name: profile.customer_name,
        specialist_name: specialistName || "",
        note,
        status: "Recommended",
        sent_date: new Date().toISOString().slice(0, 10),
      });
      await db.entities.Notification.create({
        customer_email: profile.customer_email,
        title: "New property recommendation",
        body: `${selected.title} in ${selected.city}, ${selected.state} was added to your shortlist.`,
        type: "Recommendation",
        read: false,
        link: "/dashboard/properties",
      });
      toast.success("Recommendation sent to the client");
      setSelected(null);
      setNote("");
      onDone?.();
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || "We could not send that recommendation.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-[22px] font-normal">
            Recommend a property
          </DialogTitle>
          <DialogDescription className="text-[12.5px]">
            Choose a published property to add to {profile?.customer_name}'s dashboard.
          </DialogDescription>
          {moveType && (
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Only {moveType === "Rent" ? "rental" : "for-sale"} properties are listed here, to match
              this client's search.
            </p>
          )}
        </DialogHeader>

        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by city, headline or type"
          className="h-10 rounded-lg text-[12.5px]"
        />

        <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
          {available.length === 0 ? (
            <p className="py-6 text-center text-[12px] text-muted-foreground">
              No unassigned published properties match that search.
            </p>
          ) : (
            available.map((property) => (
              <button
                key={property.id}
                type="button"
                onClick={() => setSelected(property)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  selected?.id === property.id
                    ? "border-sage-deep bg-sage/10"
                    : "border-border/80 hover:border-ink/25"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium text-ink">{property.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {property.city}, {property.state} · {property.bedrooms} bd · {property.bathrooms} ba
                  </p>
                </div>
                <span className="shrink-0 text-[12px] font-medium text-ink">
                  {money(property.price, property.listing_type)}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="note">Note for the client</Label>
          <Textarea
            id="note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Why this property fits their profile."
          />
        </div>

        {error && (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[12px] text-destructive">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-border/70 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={assign}
            disabled={!selected || saving}
            className="rounded-full bg-ink px-6 text-ivory"
          >
            {saving ? "Sending…" : "Add to client dashboard"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}