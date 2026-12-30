import { toast } from "sonner";
import { db } from "@/api/client";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import FormDialog from "@/components/admin/FormDialog";
import { listRecommendationsFor, shareProperty } from "@/lib/api";
import { copyClientLink } from "@/lib/clientLink";
import { localDay } from "@/lib/format";
import { stateCode } from "@/lib/listing-sources";

/** Saves a home as the listing's facts and link, and shares it with one client. */
export default function ShareListingDialog({ property, clientId, onClose, onShared }) {
  const { profiles, refresh } = useWorkspace();

  const share = async ({ client, note, available, ...facts }) => {
    const profile = profiles.find((p) => p.id === client);
    if (!profile) throw new Error("Choose a client.");
    const state = stateCode(facts.state);
    if (!state) throw new Error("Enter a US state, such as TX.");

    // The same listing is one property, however many clients it is shared with.
    const [existing] = property.external_url
      ? await db.entities.Property.filter({ external_url: property.external_url }, { limit: 1 })
      : [];
    if (existing) {
      const shared = await listRecommendationsFor(profile.customer_email);
      if (shared.some((r) => r.property_id === existing.id)) {
        throw new Error(`You already shared this home with ${profile.customer_name}.`);
      }
    }
    const values = {
      ...facts,
      state,
      title: facts.title || facts.address || `Rental in ${facts.city}`,
      status: "Published",
      ...(available && { availability_verified_date: localDay() }),
    };
    const saved = existing
      ? await db.entities.Property.update(existing.id, values)
      : await db.entities.Property.create({ ...property, ...values });
    await shareProperty(profile, saved, { note, specialistName: profile.specialist_name });
    toast.success(`Shared with ${profile.customer_name}`, {
      duration: 15000,
      action: { label: "Copy their link", onClick: () => copyClientLink(profile.id) },
    });
    onShared?.();
    refresh();
  };

  return (
    <FormDialog
      title="Share a home"
      description="The client sees these details right away, so share once they have paid. For photos they get a button to the original listing."
      fields={[
        {
          name: "client", label: "Client", type: "select", full: true,
          options: profiles.map((p) => ({ value: p.id, label: p.customer_name })),
        },
        { name: "address", label: "Street address", full: true, maxLength: 200 },
        { name: "city", label: "City", required: true, maxLength: 80 },
        { name: "state", label: "State", required: true, maxLength: 20 },
        { name: "zip", label: "ZIP", maxLength: 10 },
        { name: "price", label: "Monthly rent", type: "number", min: 1, required: true },
        { name: "bedrooms", label: "Bedrooms (0 for a studio)", type: "number", min: 0, required: true },
        { name: "bathrooms", label: "Bathrooms", type: "number", min: 0, step: 0.5, required: true },
        { name: "title", label: "Name of the building or home", full: true, maxLength: 160, placeholder: "Leave empty to use the address" },
        { name: "note", label: "Your note to the client", type: "textarea", placeholder: "Why this home fits them." },
        { name: "available", label: "I checked that it is still available", type: "switch" },
      ]}
      initial={{ ...property, client: clientId }}
      submitLabel="Share"
      onSubmit={share}
      onClose={onClose}
    />
  );
}
