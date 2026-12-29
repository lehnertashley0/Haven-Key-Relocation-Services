import { Bell, Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { db } from "@/api/client";
import useAsync from "@/hooks/useAsync";
import { listNotifications } from "@/lib/api";
import { relativeDate } from "@/lib/format";

export default function NotificationBell({ email }) {
  const { data, loading, reload } = useAsync(
    () => (email ? listNotifications(email) : Promise.resolve([])),
    [email],
  );
  const items = data ?? [];
  const unread = items.filter((n) => !n.read).length;

  const markAllRead = async () => {
    const unreadItems = items.filter((n) => !n.read);
    await Promise.all(unreadItems.map((n) => db.entities.Notification.update(n.id, { read: true })));
    reload();
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-ink transition-colors hover:border-ink/30"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" strokeWidth={1.7} />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sage-deep px-1 text-[9px] font-semibold text-ivory">
              {unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[330px] rounded-2xl border-border/80 p-0">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
          <p className="font-heading text-[14px] text-ink">Notifications</p>
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-ink"
            >
              <Check className="h-3 w-3" /> Mark all read
            </button>
          )}
        </div>
        <div className="max-h-[320px] overflow-y-auto">
          {loading ? (
            <p className="px-4 py-8 text-center text-[12px] text-muted-foreground">Loading…</p>
          ) : items.length === 0 ? (
            <p className="px-4 py-8 text-center text-[12px] text-muted-foreground">
              No notifications yet.
            </p>
          ) : (
            items.slice(0, 12).map((item) => (
              <div
                key={item.id}
                className={`border-b border-border/50 px-4 py-3 last:border-b-0 ${item.read ? "" : "bg-sage/[0.06]"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[12.5px] font-medium text-ink">{item.title}</p>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {relativeDate(item.created_date)}
                  </span>
                </div>
                {item.body && (
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}