import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import BrandMark from "@/components/site/BrandMark";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { label: "Home", to: "/" },
  { label: "How It Works", to: "/how-it-works" },
  { label: "Our Services", to: "/services" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, isLoadingAuth, navigateToLogin, logout } = useAuth();

  const homeFor = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-ivory/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between gap-6 px-5 lg:px-8">
        <BrandMark />

        <nav className="hidden items-center gap-5 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: "text-ink" }}
              className="text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {!isLoadingAuth && user ? (
            <>
              <Link
                to={homeFor}
                className="text-[12.5px] font-medium text-ink underline decoration-champagne decoration-2 underline-offset-4"
              >
                {user.role === "admin" ? "Admin portal" : "My dashboard"}
              </Link>
              <button
                onClick={() => logout()}
                className="text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-ink"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={navigateToLogin}
                className="text-[12.5px] font-medium text-ink transition-opacity hover:opacity-70"
              >
                Client Login
              </button>
              <Link
                to="/register"
                className="rounded-full bg-ink px-5 py-2.5 text-[12.5px] font-medium text-ivory transition-all hover:bg-ink/90"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-ink lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/70 bg-ivory px-5 pb-6 pt-4 lg:hidden">
          <nav className="flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="border-b border-border/50 py-3 font-heading text-[17px] text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-2.5">
            {!isLoadingAuth && user ? (
              <>
                <Link
                  to={homeFor}
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-ink px-5 py-3 text-center text-[13px] font-medium text-ivory"
                >
                  {user.role === "admin" ? "Admin portal" : "My dashboard"}
                </Link>
                <button
                  onClick={() => logout()}
                  className="rounded-full border border-border px-5 py-3 text-[13px] font-medium text-ink"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={navigateToLogin}
                  className="rounded-full border border-border px-5 py-3 text-[13px] font-medium text-ink"
                >
                  Client Login
                </button>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-ink px-5 py-3 text-center text-[13px] font-medium text-ivory"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}