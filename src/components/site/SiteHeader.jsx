import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import BrandMark from "@/components/site/BrandMark";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { label: "Rent", to: "/find-a-rental" },
  { label: "Buy", to: "/find-a-home" },
  { label: "How it works", to: "/how-it-works" },
  { label: "Services", to: "/services" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

/** Clear over the photo at the top of a page, solid once the visitor scrolls. */
export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef(null);
  const { user, isLoadingAuth, navigateToLogin, logout } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const signedIn = !isLoadingAuth && user;
  const home = user?.role === "admin" ? "/admin" : "/dashboard";
  const homeLabel = user?.role === "admin" ? "Admin portal" : "My dashboard";
  const closeMenu = () => menu.current?.close();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(closeMenu, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled ? "border-b border-ink/10 bg-ivory text-ink" : "border-b border-transparent text-ivory"
      }`}
    >
      <div className="wrap flex h-[76px] items-center justify-between gap-6 lg:h-[88px]">
        <div className={scrolled ? "" : "[&_.text-sage-deep]:text-ivory"}>
          <BrandMark tone={scrolled ? "dark" : "light"} />
        </div>

        <nav aria-label="Main" className="hidden items-center gap-8 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: "border-current", "aria-current": "page" }}
              inactiveProps={{ className: "border-transparent" }}
              className="border-b py-1 text-[15px] transition-colors hover:border-current"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-6">
          <div className="hidden items-center gap-6 md:flex">
            {signedIn ? (
              <>
                <button type="button" onClick={() => logout()} className="text-[15px] hover:opacity-70">
                  Sign out
                </button>
                <Link to={home} className={`btn !min-h-[46px] !px-5 ${scrolled ? "btn-ink" : "btn-light"}`}>
                  {homeLabel}
                </Link>
              </>
            ) : (
              <>
                <button type="button" onClick={navigateToLogin} className="text-[15px] hover:opacity-70">
                  Log in
                </button>
                <Link to="/register" className={`btn !min-h-[46px] !px-5 ${scrolled ? "btn-ink" : "btn-light"}`}>
                  Create account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center xl:hidden"
            onClick={() => menu.current?.showModal()}
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <Menu className="h-6 w-6" strokeWidth={1.4} />
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        className="site-menu m-0 h-dvh max-h-none w-screen max-w-none bg-night text-ivory"
      >
        <div className="wrap flex min-h-full flex-col pb-8">
          <div className="flex h-[76px] items-center justify-end lg:h-[88px]">
            <button
              type="button"
              autoFocus
              onClick={closeMenu}
              aria-label="Close menu"
              className="-mr-2 flex h-11 w-11 items-center justify-center"
            >
              <X className="h-6 w-6" strokeWidth={1.4} />
            </button>
          </div>
          <nav aria-label="Main" className="flex flex-1 flex-col justify-center">
            {[{ label: "Home", to: "/" }, ...NAV].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                activeOptions={{ exact: true }}
                activeProps={{ className: "text-champagne", "aria-current": "page" }}
                className="py-2 font-heading text-[clamp(1.9rem,6.2svh,3.25rem)] font-light leading-tight tracking-[-0.02em]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-8 grid grid-cols-2 gap-3 md:hidden">
            {signedIn ? (
              <>
                <button type="button" onClick={() => logout()} className="btn btn-line !px-3">
                  Sign out
                </button>
                <Link to={home} onClick={closeMenu} className="btn btn-light !px-3">
                  {homeLabel}
                </Link>
              </>
            ) : (
              <>
                <button type="button" onClick={navigateToLogin} className="btn btn-line !px-3">
                  Log in
                </button>
                <Link to="/register" onClick={closeMenu} className="btn btn-light !px-3">
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}
