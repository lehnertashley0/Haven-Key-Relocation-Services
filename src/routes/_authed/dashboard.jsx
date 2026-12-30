import { createFileRoute, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, Home, MessageSquare, ClipboardList } from "lucide-react";
import AppShell from "@/components/app/AppShell";
import NotificationBell from "@/components/app/NotificationBell";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/dashboard")({
  component: DashboardLayout,
});

const NAV = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Recommended properties", to: "/dashboard/properties", icon: Home },
  { label: "Messages", to: "/dashboard/messages", icon: MessageSquare },
  { label: "Relocation profile", to: "/dashboard/profile", icon: ClipboardList },
];

function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="client-area">
      <AppShell
        nav={NAV}
        label="Client dashboard"
        actions={<NotificationBell email={user?.email} />}
      >
        <Outlet />
      </AppShell>
    </div>
  );
}