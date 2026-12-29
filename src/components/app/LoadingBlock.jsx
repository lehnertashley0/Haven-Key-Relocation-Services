export function SkeletonBlock({ className = "h-24" }) {
  return <div className={`animate-pulse rounded-2xl border border-border/60 bg-sand/60 ${className}`} />;
}

export default function LoadingBlock({ rows = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBlock key={i} />
      ))}
    </div>
  );
}