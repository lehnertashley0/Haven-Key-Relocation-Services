import { createFileRoute, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, Users, Building2, MessagesSquare, UserCog, Inbox } from "lucide-react";
import AppShell from "@/components/app/AppShell";
import AdminGate from "@/components/admin/AdminGate";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

const NAV = [
  { label: "Overview", to: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Clients", to: "/admin/customers", icon: Users },
  { label: "Property library", to: "/admin/properties", icon: Building2 },
  { label: "Conversations", to: "/admin/messages", icon: MessagesSquare },
  { label: "Specialists", to: "/admin/specialists", icon: UserCog },
  { label: "Inquiries", to: "/admin/inquiries", icon: Inbox },
];

function AdminLayout() {
  const { user } = useAuth();

  return (
    <AdminGate user={user}>
      <AppShell nav={NAV} label="Administration">
        <Outlet />
      </AppShell>
    </AdminGate>
  );
}