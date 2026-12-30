import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Search, Send } from "lucide-react";
import { db } from "@/api/client";
import { toast } from "sonner";
import useAsync from "@/hooks/useAsync";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import AddFromLink from "@/components/admin/AddFromLink";
import ShareListingDialog from "@/components/admin/ShareListingDialog";
import { Card, Loaded, PageHeader, PrimaryButton, Quiet } from "@/components/admin/parts";
import FieldSelect from "@/components/app/FieldSelect";
import LoadingBlock from "@/components/app/LoadingBlock";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money, placeLabel, relativeDate } from "@/lib/format";
import { getListingSearchStatus, searchListings } from "@/lib/listing-search";
import { COUNTS, fitsFilters, PROVIDERS, sourceFor, SOURCES, stateCode } from "@/lib/listing-sources";

export const Route = createFileRoute("/_authed/admin/find-rentals")({
  component: FindRentals,
});

const NO_CLIENT = "none";

function FindRentals() {
  const loadStatus = useServerFn(getListingSearchStatus);
  const { data, error, reload } = useAsync(() => loadStatus(), []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Find rentals"
        subtitle="A client sees a home only once you share it with them."
      />
      <Card title="Add a home you found">
        <AddFromLink />
        <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
          Find a home on Zillow or anywhere else, copy its link and paste it here. You fill in the rent and rooms;
          photos stay on the original site.
        </p>
      </Card>
      <Loaded data={data} error={error} reload={reload}>
        {(status) => <SearchPage status={status} reload={reload} />}
      </Loaded>
    </div>
  );
}

function SearchPage({ status, reload }) {
  const { profiles } = useWorkspace();
  const search = useServerFn(searchListings);
  const sources = SOURCES.filter(({ provider }) => status.providers[provider]?.ready);
  const [form, setForm] = useState({
    client: NO_CLIENT, source: sources[0]?.value, city: "", state: "", maxRent: "", minBeds: "", count: 20,
  });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [found, setFound] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [sharing, setSharing] = useState(null);

  if (!sources.length) {
    return (
      <Quiet>
        Searching from here turns on once a listing service is connected. Until then, add homes by link above.
      </Quiet>
    );
  }

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));
  const typed = (key) => (event) => set(key)(event.target.value);
  const client = profiles.find((p) => p.id === form.client);
  const { provider } = sourceFor(form.source);
  const { left } = status.providers[provider];

  const pickClient = (id) => {
    const profile = profiles.find((p) => p.id === id);
    setForm((prev) => ({
      ...prev,
      client: id,
      ...(profile && {
        city: profile.destination_city || prev.city,
        state: stateCode(profile.destination_state) || prev.state,
        maxRent: (profile.move_type !== "Buy" && profile.max_budget) || "",
        minBeds: profile.bedrooms || "",
      }),
    }));
  };

  const show = (result) => {
    setFound(result);
    setShowAll(false);
    setProblem("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      const { client: _client, ...criteria } = form;
      const result = await search({ data: criteria });
      if (result.ok) show(result);
      else setProblem(result.reason);
    } catch (err) {
      setProblem(err?.message || "The search did not work. Please try again.");
    } finally {
      setBusy(false);
      reload();
    }
  };

  const saveDraft = async (listing) => {
    try {
      await db.entities.Property.create({
        ...propertyFrom(listing),
        title: listing.address || `Rental in ${listing.city}`,
        price: listing.rent ?? 0,
        status: "Draft",
      });
      toast.success("Saved to Properties as a draft");
    } catch {
      toast.error("That home could not be saved.");
    }
  };

  const fitting = found?.listings.filter((listing) => fitsFilters(listing, found.criteria)) ?? [];
  const hidden = (found?.listings.length ?? 0) - fitting.length;

  return (
    <>
      <Card title="Search for homes">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="client">Searching for</Label>
            <FieldSelect
              id="client"
              value={form.client}
              onChange={pickClient}
              options={[
                { value: NO_CLIENT, label: "No client yet" },
                ...profiles.map((p) => ({ value: p.id, label: p.customer_name })),
              ]}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="source">Search on</Label>
            <FieldSelect id="source" value={form.source} onChange={set("source")} options={sources} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input id="city" value={form.city} onChange={typed("city")} required placeholder="Austin" className="h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Input id="state" value={form.state} onChange={typed("state")} required placeholder="TX" className="h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxRent">Most rent a month</Label>
            <Input id="maxRent" type="number" min="0" value={form.maxRent} onChange={typed("maxRent")} placeholder="Any" className="h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="minBeds">Fewest bedrooms</Label>
            <Input id="minBeds" type="number" min="0" value={form.minBeds} onChange={typed("minBeds")} placeholder="Any" className="h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="count">Homes to bring back</Label>
            <FieldSelect id="count" value={form.count} onChange={(value) => set("count")(Number(value))} options={COUNTS.map((n) => ({ value: n, label: `Up to ${n}` }))} />
          </div>
          <div className="flex items-end">
            <PrimaryButton icon={Search} type="submit" disabled={busy || left === 0}>
              {busy ? "Searching…" : "Search"}
            </PrimaryButton>
          </div>
        </form>
        <p className="mt-4 text-[12px] text-muted-foreground">
          {left === 0
            ? `The free ${PROVIDERS[provider].name} listings are used up for now. They free up again 31 days after each search.`
            : `${left.toLocaleString("en-US")} free ${PROVIDERS[provider].name} listings left. Each home a search brings back uses one, and searching stops at zero, so it never costs money.`}
        </p>
        {status.recent.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
            <span className="text-[12px] text-muted-foreground">Reopen for free:</span>
            {status.recent.map((past) => (
              <button
                key={past.id}
                type="button"
                onClick={() => show({ criteria: past.criteria, listings: past.results })}
                className="rounded-full border border-border px-3 py-1.5 text-[12px] text-ink hover:border-ink/30"
              >
                {placeLabel(past.criteria.city, past.criteria.state)} · {sourceFor(past.criteria.source)?.label} · {relativeDate(past.created_date)}
              </button>
            ))}
          </div>
        )}
      </Card>

      {problem && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[13px] text-destructive">
          {problem}
        </p>
      )}

      {busy ? (
        <LoadingBlock rows={3} />
      ) : (
        found && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-[20px] text-ink">
                {fitting.length} {fitting.length === 1 ? "home" : "homes"} in {placeLabel(found.criteria.city, found.criteria.state)}
              </h2>
              {hidden > 0 && (
                <button type="button" onClick={() => setShowAll(!showAll)} className="text-[12.5px] font-medium text-sage-deep underline underline-offset-4">
                  {showAll ? "Hide" : "Show"} {hidden} outside your rent or bedrooms
                </button>
              )}
            </div>
            {found.listings.length === 0 ? (
              <Quiet>Nothing came back for that search. Try another site or a nearby city.</Quiet>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {(showAll ? found.listings : fitting).map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    lookOnly={sourceFor(found.criteria.source).provider === "apify"}
                    onShare={() => setSharing(listing)}
                    onSave={() => saveDraft(listing)}
                  />
                ))}
              </div>
            )}
          </section>
        )
      )}

      {sharing && (
        <ShareListingDialog
          property={propertyFrom(sharing)}
          clientId={client?.id}
          onClose={() => setSharing(null)}
        />
      )}
    </>
  );
}

/** The listing's facts and its link. Its photos and wording belong to the site it came from. */
const propertyFrom = (listing) => ({
  address: listing.address,
  city: listing.city,
  state: listing.state,
  zip: listing.zip,
  listing_type: "Rent",
  price: listing.rent,
  bedrooms: listing.beds,
  bathrooms: listing.baths,
  sqft: listing.sqft,
  property_type: listing.type,
  listing_source: listing.source,
  external_url: listing.url,
  photos: [],
});

// The Apify feed is licensed for the team's own use, so its results link out and can't be shared.
function ListingCard({ listing, lookOnly, onShare, onSave }) {
  const facts = [
    listing.beds === null ? null : listing.beds === 0 ? "Studio" : `${listing.beds} bd`,
    listing.baths === null ? null : `${listing.baths} ba`,
    listing.sqft && `${listing.sqft.toLocaleString("en-US")} sq ft`,
    listing.type,
  ].filter(Boolean);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card">
      <div className="relative aspect-[4/3] bg-sand">
        <Image
          src={listing.photo}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-heading text-[18px] text-ink">
            {listing.rent ? money(listing.rent, "Rent") : "Rent not listed"}
          </p>
          <span className="truncate text-[11.5px] text-muted-foreground">{listing.source}</span>
        </div>
        <p className="mt-1 text-[13px] font-medium text-ink">{listing.title}</p>
        <p className="text-[12px] text-muted-foreground">
          {listing.address && listing.address !== listing.title ? `${listing.address} · ` : ""}
          {placeLabel(listing.city, listing.state)}
        </p>
        {facts.length > 0 && <p className="mt-2 text-[12px] text-muted-foreground">{facts.join(" · ")}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          {lookOnly ? (
            <p className="flex-1 text-[12px] leading-relaxed text-muted-foreground">
              For your eyes only. Open the listing and add its own link to share it.
            </p>
          ) : (
            <>
              <button type="button" onClick={onShare} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[12px] font-medium text-ivory">
                <Send className="h-3.5 w-3.5" /> Share
              </button>
              <button type="button" onClick={onSave} className="rounded-full border border-border px-4 py-2 text-[12px] font-medium text-ink hover:border-ink/30">
                Save
              </button>
            </>
          )}
          {listing.url && (
            <a href={listing.url} target="_blank" rel="noopener noreferrer" aria-label="Open the original listing" className="rounded-full border border-border p-2 text-muted-foreground hover:border-ink/30 hover:text-ink">
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
