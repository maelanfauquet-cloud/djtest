// Convert a Spotify key/mode pair into Camelot Wheel notation.
// Spotify: key ∈ [0..11], mode ∈ {0=minor, 1=major}. Camelot: minors=A, majors=B.

const CAMELOT_MAP = {
  '0_1': '8B',
  '0_0': '5A',
  '1_1': '3B',
  '1_0': '12A',
  '2_1': '10B',
  '2_0': '7A',
  '3_1': '5B',
  '3_0': '2A',
  '4_1': '12B',
  '4_0': '9A',
  '5_1': '7B',
  '5_0': '4A',
  '6_1': '2B',
  '6_0': '11A',
  '7_1': '9B',
  '7_0': '6A',
  '8_1': '4B',
  '8_0': '1A',
  '9_1': '11B',
  '9_0': '8A',
  '10_1': '6B',
  '10_0': '3A',
  '11_1': '1B',
  '11_0': '10A',
};

export function toCamelot(key, mode) {
  if (key == null || mode == null || key < 0) return null;
  return CAMELOT_MAP[`${key}_${mode}`] || null;
}

function parseCamelot(code) {
  if (!code) return null;
  const m = /^(\d{1,2})([AB])$/.exec(code);
  if (!m) return null;
  return { num: Number(m[1]), letter: m[2] };
}

function mod12(n) {
  const r = n % 12;
  return r === 0 ? 12 : r > 0 ? r : r + 12;
}

// A track pair is compatible if:
//  - identical (same code)
//  - same number, opposite letter (relative major/minor swap)
//  - number ±1, same letter (adjacent on the wheel)
//  - number +7 (or -5), same letter (energy-boost modulation)
export function isCompatible(a, b) {
  const pa = parseCamelot(a);
  const pb = parseCamelot(b);
  if (!pa || !pb) return true; // unknown → don't warn
  if (pa.num === pb.num && pa.letter === pb.letter) return true;
  if (pa.num === pb.num && pa.letter !== pb.letter) return true;
  if (pa.letter === pb.letter) {
    const diff = Math.abs(pa.num - pb.num);
    if (diff === 1 || diff === 11) return true; // wheel wraps at 12
    if (mod12(pa.num + 7) === pb.num || mod12(pb.num + 7) === pa.num) return true;
  }
  return false;
}

export function camelotLabel(track) {
  return toCamelot(track?.key, track?.mode) || '—';
}
