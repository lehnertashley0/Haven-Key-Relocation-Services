import { useState } from "react";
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

const EMPTY = { name: "", title: "", email: "", phone: "", bio: "", regions: "", active: true };

export default function SpecialistFormDialog({ open, onOpenChange, specialist, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(specialist
      ? { ...specialist, regions: (specialist.regions || []).join(", ") }
      : {}),
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("A name is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        regions: form.regions
          ? form.regions.split(",").map((r) => r.trim()).filter(Boolean)
          : [],
      };
      if (specialist) await db.entities.Specialist.update(specialist.id, payload);
      else await db.entities.Specialist.create(payload);
      toast.success(specialist ? "Specialist updated" : "Specialist added");
      onSaved?.();
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || "We could not save this specialist.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-[22px] font-normal">
            {specialist ? "Edit specialist" : "Add a specialist"}
          </DialogTitle>
          <DialogDescription className="text-[12.5px]">
            This profile is what clients see in their dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={set("name")} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={form.title} onChange={set("title")} placeholder="Relocation Specialist" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={set("email")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={set("phone")} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="regions">Regions covered (comma separated)</Label>
            <Input id="regions" value={form.regions} onChange={set("regions")} placeholder="Southeast, Mid-Atlantic" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="bio">Short introduction</Label>
            <Textarea id="bio" rows={3} value={form.bio} onChange={set("bio")} />
          </div>
          <label className="flex items-center gap-2 text-[12px] text-muted-foreground sm:col-span-2">
            <input
              type="checkbox"
              checked={!!form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
              className="h-4 w-4 rounded border-border"
            />
            Available for new client assignments
          </label>

          {error && (
            <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[12px] text-destructive sm:col-span-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-border/70 pt-4 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-full">
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="rounded-full bg-ink px-6 text-ivory">
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}