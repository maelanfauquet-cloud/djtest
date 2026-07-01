import { isCompatible, camelotLabel } from './camelot.js';

// Target energy curve for a set of N tracks.
// Pos 1: 0.30–0.50 opening | 2–3: build | 4–6: peak 0.80–1.00 | 7: journey 0.65–0.75 | 8+: descent.
export function buildEnergyTargets(n) {
  const targets = [];
  for (let i = 0; i < n; i++) {
    const p = i / Math.max(n - 1, 1);
    let e;
    if (p < 0.15) e = 0.4;
    else if (p < 0.4) e = 0.4 + ((p - 0.15) / 0.25) * 0.5; // 0.4 → 0.9
    else if (p < 0.65) e = 0.92; // peak
    else if (p < 0.78) e = 0.7; // journey
    else e = 0.7 - ((p - 0.78) / 0.22) * 0.35; // descent → ~0.35
    targets.push(Math.max(0.15, Math.min(0.98, e)));
  }
  return targets;
}

export function phaseForIndex(i, total) {
  const p = i / Math.max(total - 1, 1);
  if (p < 0.15) return 'Opening';
  if (p < 0.4) return 'Build';
  if (p < 0.65) return 'Peak';
  if (p < 0.78) return 'Journey';
  return 'Close';
}

export function phaseColor(phase) {
  switch (phase) {
    case 'Peak':
      return '#FF6B35';
    case 'Build':
    case 'Journey':
      return '#9B7FD7';
    case 'Opening':
    case 'Close':
    default:
      return '#6B8ED7';
  }
}

// Order tracks so each slot receives the closest-energy remaining track.
// Ties broken by smallest BPM delta to the previous placed track,
// then by avoiding same-artist consecutive placements.
export function orderByEnergyCurve(tracks, size) {
  const n = Math.min(size, tracks.length);
  const targets = buildEnergyTargets(n);
  const pool = tracks.slice();
  const placed = [];

  for (let slot = 0; slot < n; slot++) {
    const target = targets[slot];
    const prev = placed[placed.length - 1];
    let bestIdx = -1;
    let bestScore = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const t = pool[i];
      const energyDelta = Math.abs((t.energy ?? 0.5) - target);
      const bpmDelta = prev ? Math.abs((t.tempo ?? 0) - (prev.tempo ?? 0)) : 0;
      const sameArtist = prev && shareArtist(prev, t) ? 0.4 : 0;
      const harmonyPenalty = prev && !isCompatible(camelotLabel(prev), camelotLabel(t)) ? 0.1 : 0;
      const bpmPenalty = bpmDelta > 4 ? (bpmDelta - 4) * 0.02 : 0;
      const score = energyDelta + bpmPenalty + sameArtist + harmonyPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) break;
    placed.push(pool.splice(bestIdx, 1)[0]);
  }
  return placed;
}

function shareArtist(a, b) {
  const ids = new Set(a.artist_ids || []);
  return (b.artist_ids || []).some((id) => ids.has(id));
}

// Annotate ordered tracks with phase + compatibility warning against previous track.
export function annotate(ordered) {
  return ordered.map((t, i, arr) => {
    const phase = phaseForIndex(i, arr.length);
    const prev = arr[i - 1];
    const camelot = camelotLabel(t);
    const prevCamelot = prev ? camelotLabel(prev) : null;
    const harmonyWarning = prev ? !isCompatible(prevCamelot, camelot) : false;
    const bpmDelta = prev ? Math.round((t.tempo ?? 0) - (prev.tempo ?? 0)) : 0;
    const bpmWarning = prev ? Math.abs(bpmDelta) > 4 : false;
    return {
      ...t,
      position: i + 1,
      phase,
      camelot,
      harmonyWarning,
      bpmWarning,
      bpmDelta,
    };
  });
}
