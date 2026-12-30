import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { db } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import FieldSelect from "@/components/app/FieldSelect";
import { listSpecialists } from "@/lib/api";
import { clearMoveHint, readMoveHint } from "@/lib/moveHint";
import { SERVICE_AREA, SERVICE_STATES, serviceStateCode } from "@/lib/serviceArea";

const PROPERTY_TYPES = [
  "Any",
  "Single-family home",
  "Townhome",
  "Condo",
  "Apartment",
  "Duplex",
  "Multi-family",
];

const BEDROOMS = [
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
  { value: "6", label: "6+" },
];

const BATHROOMS = [
  { value: "1", label: "1+" },
  { value: "1.5", label: "1.5+" },
  { value: "2", label: "2+" },
  { value: "2.5", label: "2.5+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
];

const EMPTY = {
  customer_name: "",
  phone: "",
  current_city: "",
  current_state: "",
  destination_city: "",
  destination_state: "",
  preferred_zip_codes: "",
  relocation_date: "",
  move_type: "Rent",
  max_budget: "",
  bedrooms: "2",
  bathrooms: "1",
  property_type: "Any",
  min_sqft: "",
  has_pets: false,
  pet_details: "",
  parking_requirements: "",
  desired_neighborhoods: "",
  additional_preferences: "",
};

/** A state saved before we narrowed the service area is kept, so an old profile still saves. */
const startingState = (profile, hint) =>
  serviceStateCode(profile?.destination_state) || profile?.destination_state || serviceStateCode(hint.state);

function Section({ title, hint, children }) {
  return (
    <section className="border-t border-border/70 pt-8 first:border-t-0 first:pt-0">
      <h3 className="font-heading text-[19px] text-ink">{title}</h3>
      {hint && <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">{hint}</p>}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function ProfileForm({ profile, user, onSaved }) {
  const navigate = useNavigate();
  const [hint] = useState(readMoveHint);
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    customer_name: profile?.customer_name || user?.full_name || "",
    phone: profile?.phone || "",
    current_city: profile?.current_city || "",
    current_state: profile?.current_state || "",
    destination_city: profile?.destination_city || hint.city || "",
    destination_state: startingState(profile, hint),
    preferred_zip_codes: profile?.preferred_zip_codes || "",
    relocation_date: profile?.relocation_date || "",
    move_type: profile?.move_type || "Rent",
    max_budget: profile?.max_budget ?? "",
    bedrooms: String(profile?.bedrooms ?? "2"),
    bathrooms: String(profile?.bathrooms ?? "1"),
    property_type: profile?.property_type || hint.propertyType || "Any",
    min_sqft: profile?.min_sqft ?? "",
    has_pets: profile?.has_pets ?? false,
    pet_details: profile?.pet_details || "",
    parking_requirements: profile?.parking_requirements || "",
    desired_neighborhoods: profile?.desired_neighborhoods || "",
    additional_preferences: profile?.additional_preferences || "",
  }));
  const savedState = startingState(profile, hint);
  const stateOptions = SERVICE_STATES.map(({ code, name }) => ({ value: code, label: name }));
  if (savedState && !serviceStateCode(savedState)) stateOptions.push({ value: savedState, label: savedState });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.customer_name.trim()) return setError("Please add your full name.");
    if (!form.destination_city.trim() || !form.destination_state.trim()) {
      return setError("Please tell us the city and state you are moving to.");
    }
    if (!form.max_budget) return setError("Please add a maximum budget.");

    setSaving(true);
    try {
      const payload = {
        ...form,
        max_budget: Number(form.max_budget) || 0,
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        min_sqft: Number(form.min_sqft) || 0,
        profile_complete: true,
      };

      if (profile) {
        await db.entities.RelocationProfile.update(profile.id, payload);
        toast.success("Relocation profile updated");
      } else {
        const specialists = await listSpecialists();
        const match = specialists.find((s) => s.active !== false);
        await db.entities.RelocationProfile.create({
          ...payload,
          customer_email: user.email,
          stage: "New profile",
          specialist_id: match?.id || "",
          specialist_name: match?.name || "",
        });
        toast.success(
          match
            ? `Profile created. ${match.name} is your relocation specialist.`
            : "Profile created. A specialist will be assigned shortly.",
        );
      }

      clearMoveHint();
      if (onSaved) onSaved();
      else navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err?.message || "We could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <Section
        title="About you"
        hint="So your specialist knows who they are helping and how to reach you."
      >
        <div className="space-y-2">
          <Label htmlFor="customer_name">Full name</Label>
          <Input id="customer_name" value={form.customer_name} onChange={set("customer_name")} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" value={form.phone} onChange={set("phone")} placeholder="(555) 000-0000" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="current_city">Current city</Label>
          <Input id="current_city" value={form.current_city} onChange={set("current_city")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="current_state">Current state</Label>
          <Input id="current_state" value={form.current_state} onChange={set("current_state")} />
        </div>
      </Section>

      <Section
        title="Where you are going"
        hint="A city is enough to start. ZIP codes help your specialist narrow the search."
      >
        <div className="space-y-2">
          <Label htmlFor="destination_city">Destination city</Label>
          <Input id="destination_city" value={form.destination_city} onChange={set("destination_city")} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="destination_state">Destination state</Label>
          <FieldSelect
            id="destination_state"
            value={form.destination_state}
            onChange={(value) => setForm((prev) => ({ ...prev, destination_state: value }))}
            options={stateOptions}
            placeholder="Choose a state"
          />
        </div>
        <p className="text-[14px] leading-relaxed text-muted-foreground sm:col-span-2">
          We search in {SERVICE_AREA}. Moving to another state?{" "}
          <Link to="/contact" className="text-ink underline underline-offset-4">
            Tell us where
          </Link>
          , and we'll let you know if we open there.
        </p>
        <div className="space-y-2">
          <Label htmlFor="preferred_zip_codes">Preferred ZIP codes</Label>
          <Input
            id="preferred_zip_codes"
            value={form.preferred_zip_codes}
            onChange={set("preferred_zip_codes")}
            placeholder="83702, 83706, 83646"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="relocation_date">Expected move date</Label>
          <Input
            id="relocation_date"
            type="date"
            value={form.relocation_date || ""}
            onChange={set("relocation_date")}
          />
        </div>
      </Section>

      <Section title="The home itself" hint="Minimums are fine. We can flex upward if the market requires it.">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="max_budget">Maximum rent per month</Label>
          <Input
            id="max_budget"
            type="number"
            min="0"
            value={form.max_budget}
            onChange={set("max_budget")}
            placeholder="3000"
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Bedrooms</Label>
          <FieldSelect
            value={form.bedrooms}
            onChange={(value) => setForm((prev) => ({ ...prev, bedrooms: value }))}
            options={BEDROOMS}
          />
        </div>
        <div className="space-y-2">
          <Label>Bathrooms</Label>
          <FieldSelect
            value={form.bathrooms}
            onChange={(value) => setForm((prev) => ({ ...prev, bathrooms: value }))}
            options={BATHROOMS}
          />
        </div>
        <div className="space-y-2">
          <Label>Preferred property type</Label>
          <FieldSelect
            value={form.property_type}
            onChange={(value) => setForm((prev) => ({ ...prev, property_type: value }))}
            options={PROPERTY_TYPES}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="min_sqft">Desired square footage</Label>
          <Input
            id="min_sqft"
            type="number"
            min="0"
            value={form.min_sqft}
            onChange={set("min_sqft")}
            placeholder="1800"
          />
        </div>
      </Section>

      <Section title="Pets and parking" hint="These details rule properties in or out early.">
        <div className="space-y-2 sm:col-span-2">
          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-ivory/60 px-4 py-3">
            <div>
              <Label htmlFor="has_pets" className="text-[13px]">
                Pets are moving with us
              </Label>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                We will filter for pet-friendly properties.
              </p>
            </div>
            <Switch
              id="has_pets"
              checked={form.has_pets}
              onCheckedChange={(checked) => setForm((prev) => ({ ...prev, has_pets: checked }))}
            />
          </div>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="pet_details">Pets: number, species and breeds</Label>
          <Input
            id="pet_details"
            value={form.pet_details}
            onChange={set("pet_details")}
            placeholder="2 dogs — one lab mix, one beagle"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="parking_requirements">Parking requirements</Label>
          <Input
            id="parking_requirements"
            value={form.parking_requirements}
            onChange={set("parking_requirements")}
            placeholder="Two cars, garage or covered parking preferred"
          />
        </div>
      </Section>

      <Section title="Neighborhoods and preferences" hint="Anything that would make a home feel right.">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="desired_neighborhoods">Desired neighborhoods or communities</Label>
          <Input
            id="desired_neighborhoods"
            value={form.desired_neighborhoods}
            onChange={set("desired_neighborhoods")}
            placeholder="North End, East End, or within 20 minutes of downtown"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="additional_preferences">Additional preferences and requirements</Label>
          <Textarea
            id="additional_preferences"
            rows={4}
            value={form.additional_preferences}
            onChange={set("additional_preferences")}
            placeholder="Good schools, a fenced yard, a short commute to the hospital, accessible entry, furnished options, lease length…"
          />
        </div>
      </Section>

      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[12.5px] text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 border-t border-border/70 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11.5px] leading-relaxed text-muted-foreground">
          Your profile is private to you and your relocation specialist.
        </p>
        <Button
          type="submit"
          disabled={saving}
          className="rounded-btn bg-ink px-8 py-6 text-[13px] font-medium text-ivory hover:bg-ink/90"
        >
          {saving ? "Saving…" : profile ? "Save changes" : "Submit relocation profile"}
        </Button>
      </div>
    </form>
  );
}