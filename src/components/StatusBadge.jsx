// src/components/StatusBadge.jsx
const CONFIG = {
  COMPLIANT:     { bg: 'bg-emerald-50',  text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500',  label: 'Compliant' },
  NON_COMPLIANT: { bg: 'bg-red-50',      text: 'text-red-700',     border: 'border-red-200',     dot: 'bg-red-500',     label: 'Non-Compliant' },
  IN_PROGRESS:   { bg: 'bg-blue-50',     text: 'text-blue-700',    border: 'border-blue-200',    dot: 'bg-blue-500',    label: 'In Progress' },
  PENDING:       { bg: 'bg-amber-50',    text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-500',   label: 'Pending' },
};

export default function StatusBadge({ status, size = 'md' }) {
  const cfg = CONFIG[status] || { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', dot: 'bg-gray-400', label: status };
  const sizes = size === 'sm'
    ? 'text-xs px-2 py-0.5 gap-1'
    : 'text-sm px-3 py-1 gap-1.5';
  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${cfg.bg} ${cfg.text} ${cfg.border} ${sizes}`}>
      <span className={`rounded-full flex-shrink-0 ${cfg.dot} ${dotSize}`} />
      {cfg.label}
    </span>
  );
}