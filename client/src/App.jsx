import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';

import { SeedInput } from './components/SeedInput.jsx';
import { EnergyChart } from './components/EnergyChart.jsx';
import { VibeHeader } from './components/VibeHeader.jsx';
import { SetlistCard } from './components/SetlistCard.jsx';
import { LoadingState } from './components/LoadingState.jsx';
import { useSetlistGen } from './hooks/useSetlistGen.js';

const PRESETS = [
  { id: 'auto', label: 'Auto', hint: 'Match your seeds' },
  { id: 'warm_sunset', label: 'Warm sunset', hint: '112 BPM · melodic' },
  { id: 'club_peak', label: 'Club peak', hint: '126 BPM · driving' },
  { id: 'afterhour_closing', label: 'Afterhour', hint: '118 BPM · deep' },
];

const SET_SIZES = [8, 10, 12];

function EmptyState() {
  const hints = ['Search by title', 'Or by artist name', 'Add up to 4 seeds'];
  return (
    <div className="rounded-card border border-dashed border-border p-8 text-center animate-fadeUp">
      <div className="mx-auto max-w-md">
        <div className="mb-2 inline-flex items-center gap-2 rounded-badge bg-accent/10 border border-accent/30 text-accent px-2.5 py-1 text-[10px] font-display uppercase tracking-widest">
          Ready when you are
        </div>
        <h3 className="font-display text-2xl text-text-primary mb-2">
          Add a few tracks you love
        </h3>
        <p className="text-sm text-text-muted mb-6">
          Setflow builds a full set around your seeds — with a real energy curve, matched BPM
          transitions, and harmonic mixing on the Camelot Wheel.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {hints.map((label) => (
            <span
              key={label}
              className="rounded-btn border border-border px-3 py-1.5 text-xs text-text-muted"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ErrorPanel({ error, onRetry }) {
  const isRate = error?.status === 429 || error?.code === 'RATE_LIMITED';
  return (
    <div className="rounded-card bg-card border border-accent/50 p-6 animate-fadeUp">
      <div className="text-[11px] uppercase tracking-widest text-accent mb-2">
        {isRate ? 'Rate limited' : 'Something went wrong'}
      </div>
      <div className="text-text-primary mb-4">
        {error?.message || 'Unable to generate a setlist right now.'}
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-btn bg-accent text-white px-4 py-2 text-sm font-medium hover:bg-accent-light transition-colors"
      >
        Try again
      </button>
    </div>
  );
}

export default function App() {
  const [seeds, setSeeds] = useState([]);
  const [preset, setPreset] = useState('auto');
  const [setSize, setSetSize] = useState(10);
  const [copied, setCopied] = useState(false);

  const { status, setlist, vibe, error, generate, reset } = useSetlistGen();

  const canGenerate = seeds.length > 0 && status !== 'loading';

  function handleAdd(track) {
    setSeeds((s) => (s.some((x) => x.id === track.id) ? s : [...s, track]));
  }
  function handleRemove(id) {
    setSeeds((s) => s.filter((x) => x.id !== id));
  }

  function handleGenerate() {
    generate(seeds, { preset, setSize });
  }

  function handleShuffle() {
    generate(seeds, { preset, setSize });
  }

  function handleClearAll() {
    setSeeds([]);
    reset();
  }

  function handleRemoveFromSet(id) {
    // Rebuild the set without this track (client-side trim);
    // regenerate to backfill from Spotify pool.
    const next = setlist.filter((t) => t.id !== id);
    if (next.length < setSize - 2) {
      generate(seeds, { preset, setSize });
    }
  }

  const tracklistText = useMemo(() => {
    if (!setlist) return '';
    return setlist
      .map(
        (t) =>
          `${String(t.position).padStart(2, '0')}. ${t.title} — ${t.artist} · ${
            t.tempo ? Math.round(t.tempo) : '—'
          } BPM · ${t.camelot}`,
      )
      .join('\n');
  }, [setlist]);

  async function handleCopy() {
    if (!tracklistText) return;
    try {
      await navigator.clipboard.writeText(tracklistText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // silent
    }
  }

  function handleExportPDF() {
    if (!setlist || !vibe) return;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.text('Setflow', 40, 60);
    doc.setFontSize(16);
    doc.text(vibe.label, 40, 88);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Avg ${vibe.bpm} BPM · ${Math.round(vibe.energy * 100)}% energy`, 40, 108);

    let y = 140;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('#', 40, y);
    doc.text('Track', 70, y);
    doc.text('BPM', 400, y);
    doc.text('Key', 450, y);
    doc.text('Phase', 500, y);
    doc.setFont('helvetica', 'normal');
    y += 6;
    doc.setDrawColor(200);
    doc.line(40, y, 555, y);
    y += 16;

    setlist.forEach((t) => {
      if (y > 780) {
        doc.addPage();
        y = 60;
      }
      doc.text(String(t.position).padStart(2, '0'), 40, y);
      const title = `${t.title} — ${t.artist}`.slice(0, 60);
      doc.text(title, 70, y);
      doc.text(t.tempo ? String(Math.round(t.tempo)) : '—', 400, y);
      doc.text(String(t.camelot || '—'), 450, y);
      doc.text(String(t.phase || ''), 500, y);
      y += 18;
    });

    doc.save(`setflow-${vibe.label.toLowerCase().replace(/\s+/g, '-')}.pdf`);
  }

  const showEmpty = seeds.length === 0 && status === 'idle';
  const showLoading = status === 'loading';
  const showError = status === 'error';
  const showResult = status === 'success' && setlist && setlist.length > 0;

  return (
    <div className="min-h-full">
      <header className="border-b border-border/60 backdrop-blur bg-base/80 sticky top-0 z-20">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative h-8 w-8 rounded-md bg-gradient-to-br from-accent to-accent-light">
              <div className="absolute inset-[3px] rounded bg-base flex items-center justify-center">
                <span className="font-display text-accent text-sm font-bold">S</span>
              </div>
            </div>
            <div>
              <div className="font-display font-bold text-lg leading-none">Setflow</div>
              <div className="text-[10px] uppercase tracking-widest text-text-muted mt-0.5">
                DJ set generator
              </div>
            </div>
          </div>
          <a
            href="https://developer.spotify.com/documentation/web-api"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-text-muted hover:text-text-primary hidden sm:block"
          >
            Powered by Spotify API →
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 sm:py-12 space-y-8">
        <section className="rounded-card bg-card/60 border border-border p-6 backdrop-blur-sm">
          <SeedInput seeds={seeds} onAdd={handleAdd} onRemove={handleRemove} />

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <div className="text-xs font-medium uppercase tracking-widest text-text-muted mb-2">
                Vibe preset
              </div>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreset(p.id)}
                    className={[
                      'rounded-btn border px-3 py-2 text-left transition-colors',
                      preset === p.id
                        ? 'border-accent bg-accent/10 text-text-primary'
                        : 'border-border text-text-muted hover:border-accent/40 hover:text-text-primary',
                    ].join(' ')}
                    aria-pressed={preset === p.id}
                  >
                    <div className="text-sm font-medium">{p.label}</div>
                    <div className="text-[10px] uppercase tracking-widest">{p.hint}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium uppercase tracking-widest text-text-muted mb-2">
                Set length
              </div>
              <div className="flex gap-2">
                {SET_SIZES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSetSize(n)}
                    className={[
                      'rounded-btn border px-4 py-2 font-mono text-sm transition-colors',
                      setSize === n
                        ? 'border-accent bg-accent/10 text-text-primary'
                        : 'border-border text-text-muted hover:border-accent/40 hover:text-text-primary',
                    ].join(' ')}
                    aria-pressed={setSize === n}
                    aria-label={`${n} tracks`}
                  >
                    {n} tracks
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  className="rounded-btn bg-gradient-to-br from-accent to-accent-light text-white px-5 py-2.5 text-sm font-semibold shadow-lg shadow-accent/20 hover:shadow-accent/40 transition-shadow disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {status === 'loading' ? 'Generating…' : 'Generate Set'}
                </button>
                {seeds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs text-text-muted hover:text-accent transition-colors"
                  >
                    Clear seeds
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section aria-live="polite">
          {showEmpty && <EmptyState />}
          {showLoading && <LoadingState />}
          {showError && <ErrorPanel error={error} onRetry={handleGenerate} />}

          {showResult && (
            <div className="space-y-6">
              <VibeHeader vibe={vibe} seedCount={seeds.length} />
              <EnergyChart tracks={setlist} />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-display text-sm uppercase tracking-widest text-text-muted">
                  Tracklist
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="rounded-btn border border-border px-3 py-1.5 text-xs text-text-muted hover:text-text-primary hover:border-accent transition-colors"
                  >
                    Shuffle
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded-btn border border-border px-3 py-1.5 text-xs text-text-muted hover:text-text-primary hover:border-accent transition-colors"
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    className="rounded-btn border border-border px-3 py-1.5 text-xs text-text-muted hover:text-text-primary hover:border-accent transition-colors"
                  >
                    Export PDF
                  </button>
                </div>
              </div>

              <div className="stagger space-y-2">
                {setlist.map((t) => (
                  <SetlistCard key={t.id} track={t} onRemove={handleRemoveFromSet} />
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-text-muted flex flex-wrap justify-between gap-2">
        <span>Setflow · Student portfolio project</span>
        <span>Camelot Wheel · Recharts · React · Tailwind</span>
      </footer>
    </div>
  );
}
