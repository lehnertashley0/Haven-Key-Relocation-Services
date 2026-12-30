import { STAGES } from "@/lib/format";

// What the client reads, where the team's own word for the stage would confuse.
const CLIENT_LABEL = { "Offer or application": "Application", Closed: "Moved in" };

export default function StageTracker({ stage }) {
  const current = Math.max(0, STAGES.indexOf(stage || "New profile"));

  return (
    <ol className="space-y-3">
      {STAGES.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex items-start gap-3">
            <span className="relative mt-0.5 flex flex-col items-center">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-semibold ${
                  done
                    ? "border-sage-deep bg-sage-deep text-ivory"
                    : active
                      ? "border-sage-deep bg-card text-sage-deep"
                      : "border-border bg-card text-muted-foreground"
                }`}
              >
                {done ? "✓" : index + 1}
              </span>
              {index < STAGES.length - 1 && (
                <span className={`mt-1 h-6 w-px ${done ? "bg-sage-deep/40" : "bg-border"}`} />
              )}
            </span>
            <span
              className={`text-[12.5px] leading-tight ${
                active ? "font-medium text-ink" : done ? "text-ink/70" : "text-muted-foreground"
              }`}
            >
              {CLIENT_LABEL[label] ?? label}
              {active && <span className="ml-2 text-[10px] uppercase tracking-[0.14em] text-sage-deep">now</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}