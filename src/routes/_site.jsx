import { createFileRoute, Outlet } from "@tanstack/react-router";
import CookieChoice from "@/components/site/CookieChoice";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <div className="site flex min-h-screen flex-col bg-ivory">
      <a
        href="#main"
        className="btn btn-light sr-only left-4 top-4 z-50 focus:not-sr-only focus:fixed focus:px-6"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <CookieChoice />
    </div>
  );
}