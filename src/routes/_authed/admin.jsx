import { createFileRoute, Outlet } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  CalendarDays,
  CheckSquare,
  Handshake,
  Inbox,
  LayoutDashboard,
  MapPinned,
  MessagesSquare,
  UserCog,
  Users,
} from "lucide-react";
import AppShell from "@/components/app/AppShell";
import AdminGate from "@/components/admin/AdminGate";
import AdminTopBar from "@/components/admin/AdminTopBar";
import { useWorkspace, WorkspaceProvider } from "@/components/admin/AdminWorkspace";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

const GROUPS = [
  {
    items: [
      { label: "Today", to: "/admin", icon: LayoutDashboard, exact: true },
      { label: "Tasks", to: "/admin/tasks", icon: CheckSquare, countKey: "tasks" },
      { label: "Calendar", to: "/admin/calendar", icon: CalendarDays },
    ],
  },
  {
    heading: "Clients",
    items: [
      { label: "Clients", to: "/admin/customers", icon: Users },
      { label: "Messages", to: "/admin/messages", icon: MessagesSquare, countKey: "messages" },
      { label: "Inquiries", to: "/admin/inquiries", icon: Inbox, countKey: "inquiries" },
    ],
  },
  {
    heading: "Business",
    items: [
      { label: "Find rentals", to: "/admin/find-rentals", icon: MapPinned },
      { label: "Properties", to: "/admin/properties", icon: Building2 },
      { label: "Partners", to: "/admin/partners", icon: Handshake },
      { label: "Specialists", to: "/admin/specialists", icon: UserCog },
      { label: "Reports", to: "/admin/reports", icon: BarChart3 },
    ],
  },
];
const PAGES = GROUPS.flatMap((group) => group.items);

function AdminLayout() {
  const { user } = useAuth();

  return (
    <AdminGate user={user}>
      <WorkspaceProvider>
        <AdminShell />
      </WorkspaceProvider>
    </AdminGate>
  );
}

function AdminShell() {
  const { counts } = useWorkspace();
  const groups = GROUPS.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, count: counts[item.countKey] })),
  }));

  return (
    <AppShell groups={groups} label="Admin portal" actions={<AdminTopBar pages={PAGES} />} wide>
      <Outlet />
    </AppShell>
  );
}
