/**
 * Two small charts in the brand's green. Every bar carries its own value and label,
 * so nothing depends on color or on hovering.
 */
export function BarList({ rows, format = String }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label} className="grid grid-cols-[minmax(0,9.5rem)_1fr] items-center gap-3 text-[12.5px]">
          <span className="truncate text-ink" title={row.label}>
            {row.label}
          </span>
          <span className="flex items-center gap-2">
            <span
              className="h-3.5 rounded-r bg-sage-deep"
              style={{ width: `${(row.value / max) * 82}%`, minWidth: row.value ? 3 : 0 }}
            />
            <span className="tabular-nums text-muted-foreground">{format(row.value)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ColumnChart({ rows }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ol className="flex h-44 items-stretch gap-2 sm:gap-3">
      {rows.map((row) => (
        <li key={row.key} className="flex min-w-0 flex-1 flex-col items-center gap-1.5" title={`${row.title}: ${row.value}`}>
          <span className="flex w-full flex-1 flex-col items-center justify-end gap-1 border-b border-border">
            <span className="text-[12px] tabular-nums text-ink">{row.value || ""}</span>
            <span
              className="w-full max-w-8 rounded-t bg-sage-deep"
              style={{ height: `${(row.value / max) * 82}%` }}
            />
          </span>
          <span className="text-[11.5px] text-muted-foreground">{row.label}</span>
        </li>
      ))}
    </ol>
  );
}
