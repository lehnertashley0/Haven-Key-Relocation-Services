export default function EmptyState({ icon: Icon, art, title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-sand/30 px-6 py-14 text-center">
      {art && <img src={art} alt="" width="480" height="300" className="h-auto w-full max-w-[260px] rounded-2xl" />}
      {Icon && !art && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-sage-deep">
          <Icon className="h-5 w-5" strokeWidth={1.6} />
        </span>
      )}
      <p className="mt-4 font-heading text-[18px] text-ink">{title}</p>
      {body && <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}