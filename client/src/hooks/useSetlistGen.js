import { useCallback, useState } from 'react';
import {
  fetchAudioFeatures,
  fetchRecommendations,
} from '../utils/spotifyClient.js';
import { annotate, orderByEnergyCurve } from '../utils/energyCurve.js';

const VIBE_PRESETS = {
  auto: {},
  warm_sunset: { target_energy: 0.55, target_valence: 0.65, target_tempo: 112 },
  club_peak: { target_energy: 0.85, target_valence: 0.55, target_tempo: 126 },
  afterhour_closing: { target_energy: 0.42, target_valence: 0.35, target_tempo: 118 },
};

function avg(nums) {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function buildVibe(seedFeatures, tracks) {
  const bpms = tracks.map((t) => t.tempo).filter(Boolean);
  const bpm = Math.round(avg(bpms));
  const energy = avg(tracks.map((t) => t.energy).filter((x) => x != null));
  const valence = avg(tracks.map((t) => t.valence).filter((x) => x != null));

  const energyWord =
    energy > 0.82 ? 'Peak' : energy > 0.65 ? 'Driving' : energy > 0.5 ? 'Deep' : 'Slow-burn';
  const moodWord = valence > 0.65 ? 'Euphoric' : valence > 0.45 ? 'Melodic' : 'Introspective';
  const tempoWord = bpm >= 128 ? 'Club' : bpm >= 118 ? 'House' : bpm >= 100 ? 'Downtempo' : 'Ambient';

  const label = `${energyWord} ${moodWord} ${tempoWord}`;
  const description = [
    `Averaging ${bpm} BPM with ${Math.round(energy * 100)}% average energy across ${tracks.length} tracks.`,
    `A ${moodWord.toLowerCase()} journey shaped around your ${seedFeatures.length} seed track${seedFeatures.length === 1 ? '' : 's'}.`,
  ];
  return { label, description, bpm, energy, valence };
}

export function useSetlistGen() {
  const [state, setState] = useState({
    status: 'idle', // idle | loading | success | error
    setlist: null,
    vibe: null,
    error: null,
  });

  const generate = useCallback(async (seeds, { preset = 'auto', setSize = 10 } = {}) => {
    if (!seeds || seeds.length === 0) return;
    setState({ status: 'loading', setlist: null, vibe: null, error: null });

    try {
      const seedIds = seeds.map((s) => s.id);
      const seedFeatures = await fetchAudioFeatures(seedIds);
      const featureMap = Object.fromEntries(seedFeatures.map((f) => [f.id, f]));
      const enrichedSeeds = seeds.map((s) => ({ ...s, ...(featureMap[s.id] || {}) }));

      const targetEnergy = avg(seedFeatures.map((f) => f.energy).filter((x) => x != null)) || 0.7;
      const targetTempo = avg(seedFeatures.map((f) => f.tempo).filter((x) => x != null)) || 122;
      const targetValence = avg(seedFeatures.map((f) => f.valence).filter((x) => x != null)) || 0.5;

      const presetParams = VIBE_PRESETS[preset] || {};

      const call = (overrides) =>
        fetchRecommendations({
          seed_tracks: seedIds,
          target_energy: presetParams.target_energy ?? targetEnergy,
          target_tempo: presetParams.target_tempo ?? targetTempo,
          target_valence: presetParams.target_valence ?? targetValence,
          limit: 30,
          ...overrides,
        });

      let { tracks: recs } = await call({});

      // Fallback: widen energy range if too few results.
      if (recs.length < setSize - seeds.length) {
        const wider = await call({
          min_energy: Math.max(0.05, (presetParams.target_energy ?? targetEnergy) - 0.25),
          max_energy: Math.min(1, (presetParams.target_energy ?? targetEnergy) + 0.25),
        });
        const seen = new Set(recs.map((t) => t.id));
        for (const t of wider.tracks) {
          if (!seen.has(t.id)) recs.push(t);
        }
      }

      const combined = [...enrichedSeeds.map((s) => ({ ...s, seed: true })), ...recs];
      const finalSize = Math.min(Math.max(setSize, 8), 12);
      const ordered = orderByEnergyCurve(combined, finalSize);
      const setlist = annotate(ordered);
      const vibe = buildVibe(seedFeatures, setlist);

      setState({ status: 'success', setlist, vibe, error: null });
      return { setlist, vibe };
    } catch (err) {
      setState({ status: 'error', setlist: null, vibe: null, error: err });
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', setlist: null, vibe: null, error: null });
  }, []);

  return { ...state, generate, reset };
}
