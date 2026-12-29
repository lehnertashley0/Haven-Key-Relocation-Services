import { ShieldAlert } from "lucide-react";
import { Link } from "@tanstack/react-router";

export default function AdminGate({ user, children }) {
  if (user?.role === "admin") return children;

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-6">
      <div className="max-w-md rounded-2xl border border-border/70 bg-card p-10 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-sage-deep">
          <ShieldAlert className="h-5 w-5" strokeWidth={1.7} />
        </span>
        <h1 className="mt-5 font-heading text-[24px] font-light text-ink">Administrator access only</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          This portal is reserved for Haven &amp; Key relocation specialists and administrators. If
          you believe you should have access, ask a workspace administrator to upgrade your role.
        </p>
        <Link
          to="/dashboard"
          className="mt-7 inline-flex rounded-full bg-ink px-6 py-3 text-[12.5px] font-medium text-ivory"
        >
          Go to my dashboard
        </Link>
      </div>
    </div>
  );
}