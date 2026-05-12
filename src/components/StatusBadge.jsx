// src/components/StatusBadge.jsx

const CONFIG = {
  COMPLIANT: {
    label: 'Compliant',
    bg:     'rgba(5,150,105,0.08)',
    text:   '#065f46',
    border: 'rgba(5,150,105,0.25)',
    dot:    '#059669',
    pulse:  false,
  },
  NON_COMPLIANT: {
    label: 'Non-Compliant',
    bg:     'rgba(220,38,38,0.08)',
    text:   '#991b1b',
    border: 'rgba(220,38,38,0.25)',
    dot:    '#dc2626',
    pulse:  true,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    bg:     'rgba(27,79,138,0.08)',
    text:   '#1e3a5f',
    border: 'rgba(27,79,138,0.25)',
    dot:    '#2563eb',
    pulse:  true,
  },
  PENDING: {
    label: 'Pending',
    bg:     'rgba(217,119,6,0.08)',
    text:   '#78350f',
    border: 'rgba(217,119,6,0.25)',
    dot:    '#d97706',
    pulse:  false,
  },
};

export default function StatusBadge({ status, size = 'md' }) {
  const cfg = CONFIG[status] || {
    label: status || 'Unknown',
    bg: 'rgba(122,144,176,0.08)',
    text: '#3d5270',
    border: 'rgba(122,144,176,0.25)',
    dot: '#7a90b0',
    pulse: false,
  };

  const pad   = size === 'sm' ? '3px 10px' : '5px 12px';
  const fSize = size === 'sm' ? '11px' : '12px';
  const dotSz = size === 'sm' ? '6px' : '7px';

  return (
    <span
      className="inline-flex items-center gap-1.5 font-semibold rounded-full select-none"
      style={{
        background:  cfg.bg,
        color:       cfg.text,
        border:      `1px solid ${cfg.border}`,
        padding:     pad,
        fontSize:    fSize,
        letterSpacing: '0.02em',
      }}
    >
      <span className="relative flex-shrink-0" style={{ width: dotSz, height: dotSz }}>
        {/* Animated ping for active states */}
        {cfg.pulse && (
          <span
            className="absolute inset-0 rounded-full animate-ping opacity-60"
            style={{ background: cfg.dot }}
          />
        )}
        <span
          className="relative block rounded-full"
          style={{ width: dotSz, height: dotSz, background: cfg.dot }}
        />
      </span>
      {cfg.label}
    </span>
  );
}