import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Building2, CalendarPlus, CheckSquare, Handshake, Plus, Search, User, UserPlus } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { listPartners, listProperties } from "@/lib/api";
import { placeLabel } from "@/lib/format";

// Every word typed must appear somewhere; the default matches scattered letters.
const matches = (value, search) =>
  search.toLowerCase().split(/\s+/).every((word) => value.toLowerCase().includes(word)) ? 1 : 0;

const CREATE = [
  { kind: "client", label: "Client", icon: UserPlus },
  { kind: "task", label: "Task", icon: CheckSquare },
  { kind: "appointment", label: "Appointment", icon: CalendarPlus },
  { kind: "property", label: "Property", icon: Building2 },
  { kind: "partner", label: "Partner", icon: Handshake },
];

function QuickSearch({ onClose, pages }) {
  const { profiles, open } = useWorkspace();
  const navigate = useNavigate();
  const [extra, setExtra] = useState({ properties: [], partners: [] });

  useEffect(() => {
    let current = true;
    Promise.all([listProperties(), listPartners()])
      .then(([properties, partners]) => current && setExtra({ properties, partners }))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, []);

  const pick = (action) => () => {
    onClose();
    action();
  };

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="top-[12%] max-w-xl translate-y-0 overflow-hidden rounded-2xl p-0">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">Find a client, property, partner or page.</DialogDescription>
        <Command filter={matches} className="[&_[cmdk-input]]:h-12 [&_[cmdk-item]]:cursor-pointer [&_[cmdk-item]]:rounded-lg [&_[cmdk-item]]:px-3 [&_[cmdk-item]]:py-2.5">
          <CommandInput placeholder="Search clients, properties, partners or pages" />
          <CommandList className="max-h-[420px]">
            <CommandEmpty>Nothing matches that search.</CommandEmpty>
            {profiles.length > 0 && (
              <CommandGroup heading="Clients">
                {profiles.map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`${p.customer_name} ${p.customer_email} ${p.phone || ""} ${p.destination_city || ""} ${p.id}`}
                    onSelect={pick(() =>
                      navigate({ to: "/admin/customers/$customerId", params: { customerId: p.id } }),
                    )}
                  >
                    <User /> {p.customer_name}
                    <span className="ml-auto text-xs opacity-70">
                      {placeLabel(p.destination_city, p.destination_state)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            <CommandGroup heading="Pages">
              {pages.map(({ label, to, icon: Icon }) => (
                <CommandItem key={to} value={`${label} page`} onSelect={pick(() => navigate({ to }))}>
                  <Icon /> {label}
                </CommandItem>
              ))}
            </CommandGroup>
            {extra.properties.length > 0 && (
              <CommandGroup heading="Properties">
                {extra.properties.map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`${p.title} ${p.address || ""} ${p.city} ${p.id}`}
                    onSelect={pick(() => open("property", { record: p }))}
                  >
                    <Building2 /> {p.title}
                    <span className="ml-auto text-xs opacity-70">{placeLabel(p.city, p.state)}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {extra.partners.length > 0 && (
              <CommandGroup heading="Partners">
                {extra.partners.map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`${p.name} ${p.contact_name || ""} ${p.category} ${p.id}`}
                    onSelect={pick(() => open("partner", { record: p }))}
                  >
                    <Handshake /> {p.name}
                    <span className="ml-auto text-xs opacity-70">{p.category}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminTopBar({ pages }) {
  const { open } = useWorkspace();
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setSearching(true)}
        aria-label="Search"
        className="flex h-10 items-center gap-2 rounded-full border border-border bg-card px-3 text-[13px] text-muted-foreground transition-colors hover:border-ink/30 sm:w-64 sm:px-4"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="ml-auto hidden font-body text-[11px] sm:inline">Ctrl K</kbd>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-medium text-ivory">
          <Plus className="h-4 w-4" /> New
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 rounded-xl">
          {CREATE.map(({ kind, label, icon: Icon }) => (
            <DropdownMenuItem key={kind} onSelect={() => open(kind)} className="gap-2.5 py-2.5 text-[13px]">
              <Icon className="h-4 w-4 text-sage-deep" /> {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {searching && <QuickSearch pages={pages} onClose={() => setSearching(false)} />}
    </>
  );
}
