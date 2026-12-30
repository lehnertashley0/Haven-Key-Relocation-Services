import { AlertCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import LoadingBlock from "@/components/app/LoadingBlock";

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-[28px] font-light leading-tight text-ink sm:text-[32px]">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[13px] text-muted-foreground">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function PrimaryButton({ icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-5 text-[13px] font-medium text-ivory transition-opacity hover:opacity-90 disabled:opacity-50"
    >
      {Icon && <Icon className="h-4 w-4" />} {children}
    </button>
  );
}

export function QuietButton({ icon: Icon, children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-[13px] font-medium text-ink transition-colors hover:border-ink/30 disabled:opacity-50"
    >
      {Icon && <Icon className="h-4 w-4" />} {children}
    </button>
  );
}

export function Card({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-border/70 bg-card p-5 sm:p-6 ${className}`}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-heading text-[18px] text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-11 rounded-xl border-border/80 bg-card pl-9 text-[13px]"
      />
    </div>
  );
}

/** A row of choices where one is always on, such as List / Board. */
export function Segmented({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border border-border bg-card p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-colors ${
            value === option.value ? "bg-ink text-ivory" : "text-muted-foreground hover:text-ink"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Quiet({ children }) {
  return (
    <p className="rounded-xl border border-dashed border-border bg-sand/30 px-5 py-8 text-center text-[13px] leading-relaxed text-muted-foreground">
      {children}
    </p>
  );
}

/** Shows the loading and failed states, and the page once `data` is there. */
export function Loaded({ data, error, reload, rows = 3, children }) {
  if (data) return children(data);
  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center">
        <AlertCircle className="h-5 w-5 text-destructive" />
        <p className="text-[13px] text-ink">This page could not load. Check your connection and try again.</p>
        <QuietButton onClick={reload}>Try again</QuietButton>
      </div>
    );
  }
  return <LoadingBlock rows={rows} />;
}
