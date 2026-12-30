import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardList,
  Bookmark,
  Heart,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import StatCard from "@/components/app/StatCard";
import EmptyState from "@/components/app/EmptyState";
import StageTracker from "@/components/dashboard/StageTracker";
import SpecialistCard from "@/components/dashboard/SpecialistCard";
import RecommendationCard from "@/components/property/RecommendationCard";
import {
  getMyProfile,
  getPropertyIndex,
  listMessagesFor,
  listRecommendationsFor,
  listSpecialists,
  matchMoveType,
} from "@/lib/api";
import { firstName, relativeDate, budgetLabel, placeLabel } from "@/lib/format";

export const Route = createFileRoute("/_authed/dashboard/")({
  component: CustomerOverview,
});

function CustomerOverview() {
  const { user } = useAuth();

  const { data, loading, error } = useAsync(async () => {
    if (!user?.email) return null;
    const [profile, recommendations, propertyIndex, messages, specialists] = await Promise.all([
      getMyProfile(user.email),
      listRecommendationsFor(user.email),
      getPropertyIndex(),
      listMessagesFor(user.email),
      listSpecialists(),
    ]);
    const specialist =
      specialists.find((s) => s.id === profile?.specialist_id) ||
      specialists.find((s) => s.name === profile?.specialist_name) ||
      null;
    return { profile, recommendations, propertyIndex, messages, specialist };
  }, [user?.email]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-20 animate-pulse rounded-2xl bg-sand/60" />
        <LoadingBlock rows={3} />
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-[14px] text-destructive">
        We could not load your dashboard. Please refresh the page.
      </p>
    );
  }

  const { profile, recommendations: allRecommendations, propertyIndex, messages, specialist } =
    data || {};
  const recommendations = matchMoveType(allRecommendations || [], propertyIndex, profile?.move_type);
  const name = profile?.customer_name || user?.full_name || "";

  // The team can start a client's record before the client has filled in the questionnaire.
  if (!profile || (!profile.profile_complete && !allRecommendations?.length)) {
    return (
      <div className="mx-auto max-w-2xl py-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage/12 text-sage-deep">
          <ClipboardList className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h1 className="mt-6 font-heading text-[30px] font-light leading-tight text-ink sm:text-[36px]">
          Welcome, {firstName(name)}. Let's start with your move.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[14px] leading-[1.8] text-muted-foreground">
          Complete the relocation profile and a dedicated specialist will begin researching your
          destination market. It takes about five minutes.
        </p>
        <Link
          to="/dashboard/profile"
          className="group mt-8 inline-flex items-center gap-2 rounded-btn bg-ink px-7 py-3.5 text-[14px] font-medium text-ivory"
        >
          Complete my relocation profile
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    );
  }

  const saved = recommendations.filter((r) => r.status === "Saved").length;
  const interested = recommendations.filter((r) => r.status === "Interested").length;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = recommendations.filter((r) => new Date(r.created_date).getTime() > weekAgo).length;
  const recent = recommendations.slice(0, 3);
  const lastMessages = messages.slice(-2).reverse();

  return (
    <div className="space-y-8">
      <div className="relative isolate overflow-hidden rounded-2xl bg-night text-ivory">
        <img
          src="/images/raleigh-craftsman.webp"
          alt=""
          width="1264"
          height="848"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_62%]"
        />
        <div className="photo-shade absolute inset-0 -z-10" />
        <div className="flex flex-col gap-6 px-6 pb-7 pt-28 sm:flex-row sm:items-end sm:justify-between sm:px-9 sm:pb-9 sm:pt-36">
          <div>
            <h1 className="font-heading text-[34px] font-light leading-tight sm:text-[46px]">
              Welcome back, {firstName(name)}.
            </h1>
            <p className="mt-2 text-[16px] text-ivory/85">
              {[
                placeLabel(profile.destination_city, profile.destination_state),
                profile.move_type === "Buy" ? "Home purchase" : "Rental search",
                budgetLabel(profile),
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
          <Link to="/dashboard/profile" className="btn btn-light shrink-0 self-start sm:self-auto">
            Edit preferences
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Recommendations"
          value={recommendations.length}
          hint={`${thisWeek} new this week`}
          icon={Sparkles}
        />
        <StatCard label="Saved" value={saved} hint="Your shortlist" icon={Bookmark} />
        <StatCard label="Interested" value={interested} hint="Shared with your specialist" icon={Heart} />
        <StatCard
          label="Messages"
          value={messages.length}
          hint={
            messages.length
              ? `Last ${relativeDate(messages[messages.length - 1].created_date)}`
              : "No messages yet"
          }
          icon={MessageSquare}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[20px] text-ink">Recent recommendations</h2>
            <Link
              to="/dashboard/properties"
              className="text-[12px] font-medium text-muted-foreground hover:text-ink"
            >
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              art="/art/step-research.svg"
              title="Your first recommendations are on the way"
              body="Your specialist is researching your destination market. You will be notified as soon as properties are added to your dashboard."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {recent.map((rec) => (
                <RecommendationCard
                  key={rec.id}
                  recommendation={rec}
                  property={propertyIndex?.[rec.property_id]}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <SpecialistCard specialist={specialist} />

          <div className="rounded-2xl border border-border/70 bg-card p-6">
            <p className="text-[13px] font-medium text-muted-foreground">
              Search progress
            </p>
            <div className="mt-4">
              <StageTracker stage={profile.stage} />
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card p-6">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-medium text-muted-foreground">
                Latest messages
              </p>
              <Link to="/dashboard/messages" className="text-[14px] text-muted-foreground hover:text-ink">
                Open
              </Link>
            </div>
            {lastMessages.length === 0 ? (
              <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
                No messages yet. Ask your specialist anything about the market or a recommendation.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {lastMessages.map((message) => (
                  <li key={message.id} className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                    <p className="text-[14px] font-medium text-ink">
                      {message.sender_name || message.sender_role}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-muted-foreground">
                      {message.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}