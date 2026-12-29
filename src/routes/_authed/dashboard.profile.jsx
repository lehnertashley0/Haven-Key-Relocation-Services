import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import useAsync from "@/hooks/useAsync";
import LoadingBlock from "@/components/app/LoadingBlock";
import ProfileForm from "@/components/relocation/ProfileForm";
import { getMyProfile } from "@/lib/api";

export const Route = createFileRoute("/_authed/dashboard/profile")({
  component: RelocationProfilePage,
});

function RelocationProfilePage() {
  const { user } = useAuth();
  const { data: profile, loading, reload } = useAsync(
    () => (user?.email ? getMyProfile(user.email) : Promise.resolve(null)),
    [user?.email],
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <p className="eyebrow">Relocation profile</p>
        <h1 className="mt-3 font-heading text-[30px] font-light leading-tight text-ink sm:text-[34px]">
          {profile ? "Your preferences" : "Tell us about your move"}
        </h1>
        <p className="mt-3 max-w-xl text-[13.5px] leading-[1.8] text-muted-foreground">
          The more precise this is, the better your recommendations. You can update it at any time
          and your specialist sees the changes immediately.
        </p>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-6 sm:p-9">
        {loading ? <LoadingBlock rows={4} /> : <ProfileForm profile={profile} user={user} onSaved={reload} />}
      </div>
    </div>
  );
}