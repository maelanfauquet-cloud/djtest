import { phaseColor } from '../utils/energyCurve.js';

export function PhaseTag({ phase }) {
  const color = phaseColor(phase);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-badge px-2 py-1 text-[10px] font-semibold uppercase tracking-widest font-display"
      style={{
        backgroundColor: `${color}22`,
        color,
        border: `1px solid ${color}44`,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {phase}
    </span>
  );
}
