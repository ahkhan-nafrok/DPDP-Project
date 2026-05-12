// src/components/KpiCard.jsx
// Enhanced – glassmorphism + animated gradients + risk-aware colour science

const ACCENTS = {
  blue: {
    from: '#1B4F8A', to: '#3b82f6',
    glass: 'rgba(27,79,138,0.06)',
    glow:  'rgba(27,79,138,0.18)',
    border:'rgba(27,79,138,0.18)',
    text:  '#1B4F8A',
    muted: 'rgba(27,79,138,0.55)',
    shimmer: 'rgba(59,130,246,0.10)',
  },
  green: {
    from: '#059669', to: '#34d399',
    glass: 'rgba(5,150,105,0.06)',
    glow:  'rgba(5,150,105,0.18)',
    border:'rgba(5,150,105,0.18)',
    text:  '#059669',
    muted: 'rgba(5,150,105,0.55)',
    shimmer: 'rgba(52,211,153,0.10)',
  },
  red: {
    from: '#dc2626', to: '#f87171',
    glass: 'rgba(220,38,38,0.06)',
    glow:  'rgba(220,38,38,0.18)',
    border:'rgba(220,38,38,0.18)',
    text:  '#dc2626',
    muted: 'rgba(220,38,38,0.55)',
    shimmer: 'rgba(248,113,113,0.10)',
  },
  amber: {
    from: '#d97706', to: '#fbbf24',
    glass: 'rgba(217,119,6,0.06)',
    glow:  'rgba(217,119,6,0.18)',
    border:'rgba(217,119,6,0.18)',
    text:  '#d97706',
    muted: 'rgba(217,119,6,0.55)',
    shimmer: 'rgba(251,191,36,0.10)',
  },
  sky: {
    from: '#0ea5e9', to: '#38bdf8',
    glass: 'rgba(14,165,233,0.06)',
    glow:  'rgba(14,165,233,0.18)',
    border:'rgba(14,165,233,0.18)',
    text:  '#0ea5e9',
    muted: 'rgba(14,165,233,0.55)',
    shimmer: 'rgba(56,189,248,0.10)',
  },
  purple: {
    from: '#7c3aed', to: '#a78bfa',
    glass: 'rgba(124,58,237,0.06)',
    glow:  'rgba(124,58,237,0.18)',
    border:'rgba(124,58,237,0.18)',
    text:  '#7c3aed',
    muted: 'rgba(124,58,237,0.55)',
    shimmer: 'rgba(167,139,250,0.10)',
  },
};

/* ─── Sparkline micro-bar (decorative) ──────────────────────────── */
function SparkBar({ accent }) {
  const s = ACCENTS[accent] || ACCENTS.blue;
  const heights = [40, 65, 50, 80, 60, 90, 75];
  return (
    <div className="flex items-end gap-[3px] h-7 opacity-30">
      {heights.map((h, i) => (
        <div
          key={i}
          className="w-1 rounded-sm flex-shrink-0 transition-all duration-300"
          style={{
            height: `${h}%`,
            background: `linear-gradient(180deg, ${s.to}, ${s.from})`,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Main KpiCard ──────────────────────────────────────────────── */
export default function KpiCard({
  title,
  value,
  icon,
  trendLabel,
  accent = 'blue',
  trend,
}) {
  const s = ACCENTS[accent] || ACCENTS.blue;

  return (
    <div
      className="relative rounded-2xl overflow-hidden transition-all duration-300 cursor-default group"
      style={{
        background: `linear-gradient(145deg, #ffffff 0%, ${s.glass.replace('0.06','0.12')} 100%)`,
        border: `1px solid ${s.border}`,
        boxShadow: `0 1px 3px rgba(13,27,46,0.06), 0 0 0 0 ${s.glow}`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = `0 8px 28px ${s.glow}, 0 2px 8px rgba(13,27,46,0.08)`;
        e.currentTarget.style.transform = 'translateY(-3px) scale(1.005)';
        e.currentTarget.style.borderColor = s.from + '44';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(13,27,46,0.06)';
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.borderColor = s.border;
      }}
    >
      {/* ── Gradient top bar ── */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ background: `linear-gradient(90deg, ${s.from}, ${s.to})` }}
      />

      {/* ── Corner glow blob ── */}
      <div
        className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${s.shimmer} 0%, transparent 70%)`,
          filter: 'blur(12px)',
        }}
      />

      {/* ── Glass shimmer overlay ── */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 50%, ${s.shimmer} 100%)`,
        }}
      />

      <div className="relative p-5 pt-6 flex flex-col h-full">
        {/* ── Header row ── */}
        <div className="flex items-start justify-between mb-3">
          <p
            className="text-[10.5px] font-bold uppercase tracking-[0.09em] leading-tight"
            style={{ color: s.muted }}
          >
            {title}
          </p>

          {/* Icon pill */}
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-[20px] flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
            style={{
              background: `linear-gradient(135deg, ${s.from}18, ${s.to}28)`,
              border: `1px solid ${s.from}22`,
              boxShadow: `0 2px 8px ${s.from}20`,
            }}
          >
            {icon}
          </div>
        </div>

        {/* ── Value + trend badge ── */}
        <div className="flex items-end justify-between gap-2 mb-2">
          <span
            className="text-[36px] font-bold leading-none tracking-tight"
            style={{
              background: `linear-gradient(135deg, ${s.from} 0%, ${s.to} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {value ?? '—'}
          </span>

          {trend !== undefined && (
            <span
              className="mb-1 text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0"
              style={{
                background: trend >= 0
                  ? 'rgba(5,150,105,0.10)'
                  : 'rgba(220,38,38,0.10)',
                color: trend >= 0 ? '#059669' : '#dc2626',
                border: trend >= 0
                  ? '1px solid rgba(5,150,105,0.20)'
                  : '1px solid rgba(220,38,38,0.20)',
              }}
            >
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
        </div>

        {/* ── Sparkline + trend label row ── */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t"
          style={{ borderColor: `${s.from}14` }}>
          {trendLabel && (
            <p className="text-[11.5px] leading-snug flex-1 pr-2"
              style={{ color: '#7a90b0' }}>
              {trendLabel}
            </p>
          )}
          <SparkBar accent={accent} />
        </div>
      </div>
    </div>
  );
}