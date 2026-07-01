import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function ChartTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-input bg-card border border-border shadow-2xl px-3 py-2 text-xs">
      <div className="font-display text-sm text-text-primary">{d.title}</div>
      <div className="text-text-muted">{d.artist}</div>
      <div className="mt-2 flex gap-4 font-mono">
        <span className="text-accent">{Math.round((d.energy ?? 0) * 100)}%</span>
        <span>{d.tempo ? `${Math.round(d.tempo)} BPM` : '—'}</span>
        <span>{d.camelot || '—'}</span>
      </div>
    </div>
  );
}

export function EnergyChart({ tracks }) {
  const data = tracks.map((t, i) => ({
    idx: i + 1,
    title: t.title,
    artist: t.artist,
    energy: t.energy ?? 0.5,
    tempo: t.tempo,
    camelot: t.camelot,
    phase: t.phase,
  }));

  return (
    <div className="rounded-card bg-card border border-border p-4 sm:p-6 animate-fadeUp">
      <div className="mb-4 flex items-baseline justify-between gap-4 flex-wrap">
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-text-muted">
            Energy curve
          </div>
          <div className="font-display text-lg text-text-primary">
            {tracks.length}-track journey
          </div>
        </div>
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-phase-open" />
            Opening
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-phase-build" />
            Build
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-phase-peak" />
            Peak
          </span>
        </div>
      </div>

      <div className="h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF6B35" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#FF6B35" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1E1E30" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="idx"
              tick={{ fill: '#8B8FA8', fontFamily: 'JetBrains Mono', fontSize: 11 }}
              axisLine={{ stroke: '#1E1E30' }}
              tickLine={{ stroke: '#1E1E30' }}
            />
            <YAxis
              domain={[0, 1]}
              ticks={[0, 0.25, 0.5, 0.75, 1]}
              tickFormatter={(v) => `${Math.round(v * 100)}`}
              tick={{ fill: '#8B8FA8', fontFamily: 'JetBrains Mono', fontSize: 11 }}
              axisLine={{ stroke: '#1E1E30' }}
              tickLine={{ stroke: '#1E1E30' }}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#FFB347', strokeWidth: 1, strokeDasharray: '3 3' }} />
            <Area
              type="monotone"
              dataKey="energy"
              stroke="#FF6B35"
              strokeWidth={2.5}
              fill="url(#energyFill)"
              dot={{ r: 4, fill: '#09090F', stroke: '#FF6B35', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#FFB347', stroke: '#09090F', strokeWidth: 2 }}
              isAnimationActive
              animationDuration={Math.max(600, tracks.length * 80)}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
