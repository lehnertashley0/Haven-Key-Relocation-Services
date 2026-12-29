import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, Menu, X } from "lucide-react";
import BrandMark from "@/components/site/BrandMark";
import { useAuth } from "@/lib/AuthContext";
import { initials } from "@/lib/format";

function Count({ value }) {
  if (!value) return null;
  return (
    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-sage-deep px-1.5 text-[10.5px] font-semibold text-ivory">
      {value > 99 ? "99+" : value}
    </span>
  );
}

/** `groups` is a list of { heading, items }; a short menu is one group without a heading. */
export default function AppShell({ nav, groups = [{ items: nav }], label, actions, wide, children }) {
  const items = groups.flatMap((group) => group.items);
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[262px] shrink-0 flex-col border-r border-border/70 bg-card lg:flex">
        <div className="px-6 py-6">
          <BrandMark compact />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-1">
          {groups.map(({ heading, items: groupItems }, index) => (
            <div key={heading || index} className="mb-4 space-y-0.5">
              {heading && (
                <p className="px-3 pb-1 pt-1 text-[11px] font-medium text-muted-foreground">{heading}</p>
              )}
              {groupItems.map(({ label: itemLabel, to, icon: Icon, exact, count }) => (
                <Link
                  key={to}
                  to={to}
                  activeOptions={{ exact: !!exact, includeSearch: false }}
                  activeProps={{ className: "bg-sage/12 !text-ink" }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-sand/70 hover:text-ink"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.7} />
                  {itemLabel}
                  <Count value={count} />
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-border/70 px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage/15 text-[11px] font-semibold text-sage-deep">
              {initials(user?.full_name || user?.email)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-medium text-ink">
                {user?.full_name || "Account"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <Link to="/" className="text-[11.5px] text-muted-foreground hover:text-ink">
              View website
            </Link>
            <button
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-ivory/90 backdrop-blur-xl">
          <div className="flex h-[68px] items-center justify-between gap-4 px-5 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOpen((v) => !v)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-ink lg:hidden"
                aria-label="Menu"
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <span className="hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground lg:block">
                {label}
              </span>
              <span className="lg:hidden">
                <BrandMark compact />
              </span>
            </div>
            <div className="flex items-center gap-2">{actions}</div>
          </div>

          <div className="flex gap-1 overflow-x-auto border-t border-border/60 px-4 py-2 no-scrollbar lg:hidden">
            {items.map(({ label: itemLabel, to, exact, count }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: !!exact, includeSearch: false }}
                activeProps={{ className: "bg-ink !text-ivory" }}
                className="shrink-0 rounded-full border border-border px-3.5 py-1.5 text-[12px] font-medium text-muted-foreground"
              >
                {itemLabel}
                {count > 0 && ` (${count})`}
              </Link>
            ))}
          </div>

          {open && (
            <div className="border-t border-border/60 px-4 pb-4 pt-2 lg:hidden">
              <button
                onClick={() => logout()}
                className="mt-2 inline-flex items-center gap-2 text-[12.5px] text-muted-foreground"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          )}
        </header>

        <main className={`mx-auto ${wide ? "max-w-[1360px]" : "max-w-6xl"} px-5 py-8 lg:px-8 lg:py-10`}>{children}</main>
      </div>
    </div>
  );
}