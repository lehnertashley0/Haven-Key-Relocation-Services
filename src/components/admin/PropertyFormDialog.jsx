import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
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
import FieldSelect from "@/components/app/FieldSelect";
import { fetchListingPreview } from "@/lib/server-fns";

const TYPES = [
  "Single-family home",
  "Townhome",
  "Condo",
  "Apartment",
  "Duplex",
  "Multi-family",
];

const EMPTY = {
  title: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  listing_type: "Rent",
  price: "",
  bedrooms: "",
  bathrooms: "",
  sqft: "",
  property_type: "Single-family home",
  description: "",
  listing_source: "",
  external_url: "",
  specialist_notes: "",
  availability_verified_date: "",
  status: "Draft",
  is_sample: false,
  photos: [],
};

export default function PropertyFormDialog({ open, onOpenChange, property, onSaved, addedBy }) {
  const fetchPreview = useServerFn(fetchListingPreview);
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(property || {}) }));
  const [photos, setPhotos] = useState(property?.photos || []);
  const [linkUrl, setLinkUrl] = useState(property?.external_url || "");
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const runPreview = async () => {
    if (!linkUrl.trim()) return;
    setFetching(true);
    setError("");
    try {
      const result = await fetchPreview({ data: { url: linkUrl.trim() } });
      if (!result?.ok) {
        setError(result?.reason || "No preview available. Enter the details manually.");
      } else {
        const preview = result.preview;
        setForm((prev) => ({
          ...prev,
          title: prev.title || preview.title,
          external_url: linkUrl.trim(),
          listing_source: preview.source,
          description: prev.description || preview.description,
        }));
        if (preview.image) setPhotos((prev) => (prev.includes(preview.image) ? prev : [preview.image, ...prev]));
        toast.success("Preview added. Review every field before publishing.");
      }
    } catch {
      setError("The preview could not be read. Enter the details manually.");
    } finally {
      setFetching(false);
    }
  };

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await db.storage.uploadPublicFile({ file });
      setPhotos((prev) => [...prev, file_url]);
      toast.success("Photo added");
    } catch {
      setError("That photo could not be uploaded.");
    } finally {
      setUploading(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    if (!form.title.trim() || !form.city.trim() || !form.state.trim() || !form.price) {
      setError("Title, city, state and price are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price) || 0,
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        sqft: Number(form.sqft) || 0,
        photos,
        external_url: form.external_url || linkUrl,
        added_by: property?.added_by || addedBy || "",
      };
      if (property) await db.entities.Property.update(property.id, payload);
      else await db.entities.Property.create(payload);
      toast.success(property ? "Property updated" : "Property added");
      onSaved?.();
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || "We could not save this property.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-[22px] font-normal">
            {property ? "Edit property" : "Add a property"}
          </DialogTitle>
          <DialogDescription className="text-[12.5px]">
            Enter listing details manually, or start from a link preview. Only publish photography
            and content you have permission to use, and credit the source.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={save} className="space-y-6">
          <div className="rounded-xl border border-border/80 bg-sand/40 p-4">
            <Label htmlFor="link" className="text-[12px]">
              Listing URL
            </Label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <Input
                id="link"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://www.zillow.com/homedetails/…"
                className="h-10 rounded-lg bg-card text-[12.5px]"
              />
              <Button
                type="button"
                onClick={runPreview}
                disabled={fetching}
                variant="outline"
                className="shrink-0 rounded-full border-ink/20 text-[12px]"
              >
                {fetching ? "Reading…" : "Fetch preview"}
              </Button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Only the source's public title, image and summary are read. Availability and details
              must be verified by you before publishing.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Headline</Label>
              <Input id="title" value={form.title} onChange={set("title")} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">Street address</Label>
              <Input id="address" value={form.address} onChange={set("address")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={set("city")} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={form.state} onChange={set("state")} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zip">ZIP</Label>
              <Input id="zip" value={form.zip} onChange={set("zip")} />
            </div>
            <div className="space-y-2">
              <Label>Listing type</Label>
              <FieldSelect
                value={form.listing_type}
                onChange={(value) => setForm((prev) => ({ ...prev, listing_type: value }))}
                options={["Rent", "Buy"]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">
                {form.listing_type === "Rent" ? "Monthly rent" : "Asking price"}
              </Label>
              <Input id="price" type="number" value={form.price} onChange={set("price")} required />
            </div>
            <div className="space-y-2">
              <Label>Property type</Label>
              <FieldSelect
                value={form.property_type}
                onChange={(value) => setForm((prev) => ({ ...prev, property_type: value }))}
                options={TYPES}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Bedrooms</Label>
              <Input id="bedrooms" type="number" value={form.bedrooms} onChange={set("bedrooms")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Bathrooms</Label>
              <Input id="bathrooms" type="number" step="0.5" value={form.bathrooms} onChange={set("bathrooms")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sqft">Square footage</Label>
              <Input id="sqft" type="number" value={form.sqft} onChange={set("sqft")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="availability">Availability verified</Label>
              <Input
                id="availability"
                type="date"
                value={form.availability_verified_date || ""}
                onChange={set("availability_verified_date")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="source">Listing source</Label>
              <Input id="source" value={form.listing_source} onChange={set("listing_source")} placeholder="Zillow" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="external">Listing URL</Label>
              <Input id="external" value={form.external_url} onChange={set("external_url")} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" rows={4} value={form.description} onChange={set("description")} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="notes">Specialist notes (shown to clients)</Label>
              <Textarea
                id="notes"
                rows={3}
                value={form.specialist_notes}
                onChange={set("specialist_notes")}
                placeholder="Why this fits, and what to watch out for."
              />
            </div>
          </div>

          <div>
            <Label>Photographs</Label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {photos.map((photo) => (
                <div key={photo} className="relative h-16 w-24 overflow-hidden rounded-lg border border-border">
                  <img src={photo} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((p) => p !== photo))}
                    className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-ink/80 text-[9px] text-ivory"
                  >
                    ×
                  </button>
                </div>
              ))}
              <label className="flex h-16 w-24 cursor-pointer items-center justify-center rounded-lg border border-dashed border-border text-[10.5px] text-muted-foreground hover:border-ink/30">
                {uploading ? "Uploading…" : "+ Photo"}
                <input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} />
              </label>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Uploaded photos are stored publicly — anyone with the link can open them. Only upload
              images the business is cleared to use.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Status</Label>
              <FieldSelect
                value={form.status}
                onChange={(value) => setForm((prev) => ({ ...prev, status: value }))}
                options={["Draft", "Published", "Archived"]}
              />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-[12px] text-muted-foreground">
              <input
                type="checkbox"
                checked={!!form.is_sample}
                onChange={(e) => setForm((prev) => ({ ...prev, is_sample: e.target.checked }))}
                className="h-4 w-4 rounded border-border"
              />
              Mark as sample / demonstration record
            </label>
          </div>

          {error && (
            <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[12px] text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-border/70 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-full">
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="rounded-full bg-ink px-6 text-ivory">
              {saving ? "Saving…" : property ? "Save changes" : "Add property"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}