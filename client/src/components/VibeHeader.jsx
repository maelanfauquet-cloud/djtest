export function VibeHeader({ vibe, seedCount }) {
  if (!vibe) return null;
  return (
    <div className="rounded-card bg-card border border-border p-6 animate-fadeUp">
      <div className="text-[11px] uppercase tracking-[0.25em] text-text-muted mb-2">
        Vibe · from {seedCount} seed{seedCount === 1 ? '' : 's'}
      </div>
      <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-tight">
        {vibe.label}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3 max-w-2xl">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-text-muted">Avg BPM</div>
          <div className="font-mono text-xl text-accent">{vibe.bpm}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-widest text-text-muted">Avg energy</div>
          <div className="font-mono text-xl text-accent">{Math.round(vibe.energy * 100)}%</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-widest text-text-muted">Mood</div>
          <div className="font-mono text-xl text-accent">{Math.round(vibe.valence * 100)}%</div>
        </div>
      </div>
      <div className="mt-4 text-sm text-text-muted max-w-2xl space-y-1">
        {vibe.description.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </div>
  );
}
