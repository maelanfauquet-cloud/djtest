import { useEffect, useRef, useState } from 'react';
import { useSpotifySearch } from '../hooks/useSpotifySearch.js';

const MAX_SEEDS = 4;

function TrackRow({ track, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(track)}
      className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-hover transition-colors"
      aria-label={`Add ${track.title} by ${track.artist} as a seed`}
    >
      {track.cover_url ? (
        <img
          src={track.cover_url}
          alt=""
          className="h-9 w-9 rounded-md object-cover flex-shrink-0"
          loading="lazy"
        />
      ) : (
        <div className="h-9 w-9 rounded-md bg-hover flex-shrink-0" />
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-text-primary">{track.title}</div>
        <div className="truncate text-xs text-text-muted">{track.artist}</div>
      </div>
    </button>
  );
}

export function SeedInput({ seeds, onAdd, onRemove }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const { results, loading, error } = useSpotifySearch(query);

  useEffect(() => {
    function onDocClick(e) {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const canAdd = seeds.length < MAX_SEEDS;
  const filteredResults = results.filter((r) => !seeds.some((s) => s.id === r.id));

  function handleSelect(track) {
    onAdd(track);
    setQuery('');
    setOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor="seed-search" className="block text-xs font-medium uppercase tracking-widest text-text-muted mb-2">
        Seed tracks · {seeds.length}/{MAX_SEEDS}
      </label>

      <div className="flex flex-wrap gap-2 mb-3">
        {seeds.map((s) => (
          <span
            key={s.id}
            className="inline-flex items-center gap-2 rounded-input bg-card border border-border py-1.5 pl-1.5 pr-2 animate-fadeUp"
          >
            {s.cover_url ? (
              <img src={s.cover_url} alt="" className="h-6 w-6 rounded object-cover" />
            ) : (
              <span className="h-6 w-6 rounded bg-hover" />
            )}
            <span className="text-sm max-w-[220px] truncate">
              <span className="font-medium">{s.title}</span>{' '}
              <span className="text-text-muted">— {s.artist}</span>
            </span>
            <button
              type="button"
              onClick={() => onRemove(s.id)}
              className="ml-1 text-text-muted hover:text-accent text-lg leading-none"
              aria-label={`Remove ${s.title}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      <div className="relative">
        <input
          id="seed-search"
          ref={inputRef}
          type="text"
          value={query}
          disabled={!canAdd}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={
            canAdd ? 'Search a track — title, artist…' : `You can add up to ${MAX_SEEDS} tracks`
          }
          className="w-full rounded-input bg-card border border-border px-4 py-3 text-text-primary placeholder:text-text-muted disabled:opacity-50 focus:border-accent transition-colors"
          aria-label="Search for a seed track"
          aria-autocomplete="list"
          aria-expanded={open && (filteredResults.length > 0 || loading)}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted animate-pulseSoft">
            searching…
          </div>
        )}
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute z-30 mt-2 w-full rounded-card bg-card border border-border shadow-2xl overflow-hidden animate-fadeUp">
          {error && (
            <div className="px-3 py-3 text-sm text-accent">
              {error.message}
            </div>
          )}
          {!error && filteredResults.length === 0 && !loading && (
            <div className="px-3 py-3 text-sm text-text-muted">No results</div>
          )}
          <div className="max-h-72 overflow-y-auto divide-y divide-border-muted">
            {filteredResults.map((t) => (
              <TrackRow key={t.id} track={t} onSelect={handleSelect} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
