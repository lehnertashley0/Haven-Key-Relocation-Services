import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Home } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import EmptyState from "@/components/app/EmptyState";
import RecommendationCard from "@/components/property/RecommendationCard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getMyProfile, getPropertyIndex, listRecommendationsFor, matchMoveType } from "@/lib/api";
import { placeLabel } from "@/lib/format";

export const Route = createFileRoute("/_authed/dashboard/properties")({
  component: RecommendedProperties,
});

const TABS = [
  { value: "all", label: "All" },
  { value: "Saved", label: "Saved" },
  { value: "Interested", label: "Interested" },
  { value: "Rejected", label: "Passed" },
];

function RecommendedProperties() {
  const { user } = useAuth();
  const [tab, setTab] = useState("all");
  const [busy, setBusy] = useState(false);

  const { data, loading, reload } = useAsync(async () => {
    if (!user?.email) return null;
    const [profile, recommendations, propertyIndex] = await Promise.all([
      getMyProfile(user.email),
      listRecommendationsFor(user.email),
      getPropertyIndex(),
    ]);
    return { profile, recommendations, propertyIndex };
  }, [user?.email]);

  const updateStatus = async (recommendation, status) => {
    setBusy(true);
    try {
      await db.entities.Recommendation.update(recommendation.id, { status });
      toast.success(
        status === "Saved"
          ? "Saved to your shortlist"
          : status === "Interested"
            ? "Marked as interested"
            : "Marked as passed",
      );
      reload();
    } catch {
      toast.error("We could not update that property. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingBlock rows={3} />;

  const { profile, recommendations: allRecommendations, propertyIndex } = data || {};
  const recommendations = matchMoveType(allRecommendations || [], propertyIndex, profile?.move_type);
  const filtered = tab === "all" ? recommendations : recommendations.filter((r) => r.status === tab);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Recommended for you</p>
          <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
            Your property shortlist
          </h1>
          {profile && (
            <p className="mt-2 text-[12.5px] text-muted-foreground">
              {profile.move_type === "Rent" ? "Rental" : "Purchase"} search in{" "}
              {placeLabel(profile.destination_city, profile.destination_state) || "your new city"} · {recommendations.length}{" "}
              {recommendations.length === 1 ? "recommendation" : "recommendations"}
            </p>
          )}
        </div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="rounded-full bg-sand/70 p-1">
            {TABS.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="rounded-full px-3.5 py-1.5 text-[11.5px] data-[state=active]:bg-card data-[state=active]:text-ink"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Home}
          art={tab === "all" ? "/art/step-research.svg" : undefined}
          title={tab === "all" ? "No recommendations yet" : "Nothing here yet"}
          body={
            tab === "all"
              ? "Your specialist is researching your destination market. New recommendations appear here and you will be notified."
              : "Properties you mark will appear in this view."
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((rec) => (
            <RecommendationCard
              key={rec.id}
              recommendation={rec}
              property={propertyIndex?.[rec.property_id]}
              onStatus={updateStatus}
              busy={busy}
            />
          ))}
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Sample records are labelled and are not real listings. Availability is confirmed by your
        specialist before you act on a property.
      </p>
    </div>
  );
}