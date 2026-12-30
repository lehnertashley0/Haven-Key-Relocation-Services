import { Building2, Mail, MessageSquare, NotebookPen, Pencil, Phone, Plus, UserPlus, Users } from "lucide-react";
import { useWorkspace } from "@/components/admin/AdminWorkspace";
import { Card, QuietButton } from "@/components/admin/parts";
import { shortDate, timeOfDay } from "@/lib/format";

const ICONS = { Note: NotebookPen, Call: Phone, Email: Mail, Text: MessageSquare, Meeting: Users };

/** Notes and contact the team logged, together with what the portal already knows happened. */
export default function ActivityLog({ profile, activities, recommendations, propertyIndex }) {
  const { open } = useWorkspace();
  const entries = [
    ...activities.map((activity) => ({
      id: activity.id,
      date: activity.created_date,
      icon: ICONS[activity.kind] || NotebookPen,
      title: [activity.kind, activity.author_name].filter(Boolean).join(" · "),
      body: activity.body,
      activity,
    })),
    ...recommendations.map((rec) => ({
      id: rec.id,
      date: rec.created_date,
      icon: Building2,
      title: `Recommended ${propertyIndex[rec.property_id]?.title || "a property"}`,
    })),
    { id: "created", date: profile.created_date, icon: UserPlus, title: "Client record created" },
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <Card
      title="Activity"
      action={
        <QuietButton icon={Plus} onClick={() => open("activity", { defaults: { profile_id: profile.id } })}>
          Log activity
        </QuietButton>
      }
    >
      <ol>
        {entries.map(({ id, date, icon: Icon, title, body, activity }) => (
          <li key={id} className="flex gap-3.5 border-b border-border/60 py-3.5 last:border-b-0">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-sage-deep">
              <Icon className="h-4 w-4" strokeWidth={1.7} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-ink">{title}</p>
              {body && <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-ink/80">{body}</p>}
              <p className="mt-1 text-[12px] text-muted-foreground">
                {shortDate(date)}, {timeOfDay(date)}
              </p>
            </div>
            {activity && (
              <button
                type="button"
                onClick={() => open("activity", { record: activity })}
                aria-label="Edit activity"
                className="self-start p-2 text-muted-foreground hover:text-ink"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}
