export function LoadingState() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="rounded-card bg-card border border-border p-6">
        <div className="h-3 w-24 rounded bg-hover animate-pulseSoft" />
        <div className="mt-3 h-8 w-2/3 rounded bg-hover animate-pulseSoft" />
        <div className="mt-4 grid grid-cols-3 gap-4 max-w-md">
          <div className="h-10 rounded bg-hover animate-pulseSoft" />
          <div className="h-10 rounded bg-hover animate-pulseSoft" />
          <div className="h-10 rounded bg-hover animate-pulseSoft" />
        </div>
      </div>
      <div className="rounded-card bg-card border border-border p-6">
        <div className="h-3 w-32 rounded bg-hover animate-pulseSoft" />
        <div className="mt-4 h-56 rounded bg-hover animate-pulseSoft" />
      </div>
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-16 rounded-card bg-card border border-border animate-pulseSoft"
            style={{ animationDelay: `${i * 0.08}s` }}
          />
        ))}
      </div>
    </div>
  );
}
