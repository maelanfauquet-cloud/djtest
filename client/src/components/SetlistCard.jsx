import { PhaseTag } from './PhaseTag.jsx';

function EnergyBar({ value }) {
  const pct = Math.max(0, Math.min(100, Math.round((value ?? 0) * 100)));
  return (
    <div className="h-1.5 w-16 rounded-full bg-hover overflow-hidden">
      <div
        className="h-full rounded-full bg-gradient-to-r from-accent-light to-accent"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function SetlistCard({ track, onRemove }) {
  return (
    <div
      className={[
        'group relative rounded-card border p-4 transition-all',
        track.seed
          ? 'bg-gradient-to-br from-[#1D1424] to-card border-accent/50'
          : 'bg-card border-border hover:border-accent/40 hover:bg-hover',
      ].join(' ')}
    >
      <div className="flex items-center gap-4">
        <div className="font-mono text-xs text-text-muted w-6 text-right tabular-nums">
          {String(track.position).padStart(2, '0')}
        </div>

        {track.cover_url_large || track.cover_url ? (
          <img
            src={track.cover_url_large || track.cover_url}
            alt=""
            className="h-12 w-12 rounded-md object-cover flex-shrink-0"
            loading="lazy"
          />
        ) : (
          <div className="h-12 w-12 rounded-md bg-hover flex-shrink-0" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="truncate font-medium text-text-primary">{track.title}</span>
            {track.seed && (
              <span className="rounded-badge bg-accent/15 text-accent border border-accent/40 px-1.5 py-0.5 text-[9px] font-display uppercase tracking-widest">
                Seed
              </span>
            )}
          </div>
          <div className="truncate text-sm text-text-muted">{track.artist}</div>
        </div>

        <div className="hidden sm:flex items-center gap-4">
          <EnergyBar value={track.energy} />
          <div className="font-mono text-sm tabular-nums w-16 text-right">
            {track.tempo ? Math.round(track.tempo) : '—'}
            <span className="text-text-muted text-[10px] ml-1">BPM</span>
          </div>
          <div className="font-mono text-sm w-10 text-center text-accent-light">
            {track.camelot}
          </div>
          <PhaseTag phase={track.phase} />
        </div>

        <div className="flex items-center gap-2">
          {track.external_url && (
            <a
              href={track.external_url}
              target="_blank"
              rel="noreferrer"
              className="rounded-btn border border-border px-2 py-1 text-[10px] uppercase tracking-widest text-text-muted hover:text-text-primary hover:border-accent transition-colors"
              aria-label={`Open ${track.title} in Spotify`}
            >
              Spotify
            </a>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(track.id)}
              disabled={track.seed}
              className="rounded-btn border border-border px-2 py-1 text-[10px] uppercase tracking-widest text-text-muted hover:text-accent hover:border-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label={`Replace ${track.title}`}
              title={track.seed ? "Can't remove a seed" : 'Replace this track'}
            >
              Replace
            </button>
          )}
        </div>
      </div>

      {/* Mobile row */}
      <div className="sm:hidden mt-3 flex items-center gap-3 flex-wrap">
        <EnergyBar value={track.energy} />
        <span className="font-mono text-xs">
          {track.tempo ? Math.round(track.tempo) : '—'} BPM
        </span>
        <span className="font-mono text-xs text-accent-light">{track.camelot}</span>
        <PhaseTag phase={track.phase} />
      </div>

      {(track.harmonyWarning || track.bpmWarning) && (
        <div className="mt-3 flex items-center gap-2 text-[11px] text-accent">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
          {track.harmonyWarning && <span>Harmonic clash with previous track</span>}
          {track.harmonyWarning && track.bpmWarning && <span className="text-text-muted">·</span>}
          {track.bpmWarning && (
            <span>
              BPM jump of {track.bpmDelta > 0 ? '+' : ''}
              {track.bpmDelta}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
