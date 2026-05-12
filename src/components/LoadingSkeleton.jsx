// src/components/LoadingSkeleton.jsx

function Sk({ className = '' }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

function CardSkeleton() {
  return (
    <div
      className="rounded-2xl p-5 pt-6 overflow-hidden relative"
      style={{ background: '#fff', border: '1px solid #e1e8f4' }}
    >
      <div className="skeleton absolute top-0 left-0 right-0 h-[3px] rounded-none" />
      <div className="flex items-start justify-between mb-4">
        <Sk className="h-2.5 w-24" />
        <Sk className="h-9 w-9 rounded-xl" />
      </div>
      <Sk className="h-9 w-16 mb-2" />
      <Sk className="h-3 w-32" />
    </div>
  );
}

function TableRowSkeleton({ cols = 6 }) {
  const widths = ['w-10', 'w-52', 'w-24', 'w-28', 'w-20', 'w-16'];
  return (
    <div className="flex items-center gap-4 px-5 py-[15px] border-b border-[#f0f4fa]">
      {Array.from({ length: cols }).map((_, i) => (
        <Sk key={i} className={`h-4 flex-shrink-0 ${widths[i] || 'w-20'}`} />
      ))}
    </div>
  );
}

export default function LoadingSkeleton({ type = 'table', rows = 7 }) {

  /* ── Cards (Dashboard KPIs) ─────────────────── */
  if (type === 'cards') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Sk className="h-6 w-52 mb-2" />
            <Sk className="h-3.5 w-36" />
          </div>
          <Sk className="h-11 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
        <Sk className="h-[140px] w-full rounded-2xl" />
      </div>
    );
  }

  /* ── Detail page ─────────────────────────────── */
  if (type === 'detail') {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <Sk className="h-4 w-28" />
        {/* Header card */}
        <div className="rounded-2xl p-6" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Sk className="h-5 w-24 mb-3 rounded-full" />
              <Sk className="h-7 w-80 mb-2" />
              <Sk className="h-3.5 w-48" />
            </div>
            <div className="flex gap-2">
              <Sk className="h-11 w-20 rounded-xl" />
              <Sk className="h-11 w-20 rounded-xl" />
            </div>
          </div>
        </div>
        {/* Detail grid */}
        <div className="rounded-2xl p-6" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
          <Sk className="h-4 w-32 mb-5" />
          <div className="grid grid-cols-2 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={i === 4 ? 'col-span-2' : ''}>
                <Sk className="h-2.5 w-20 mb-2" />
                <Sk className="h-5 w-40" />
              </div>
            ))}
          </div>
        </div>
        <Sk className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  /* ── Form page ───────────────────────────────── */
  if (type === 'form') {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <Sk className="h-4 w-16 mb-1" />
        <Sk className="h-7 w-64 mb-1" />
        <Sk className="h-3.5 w-80" />
        <div className="rounded-2xl p-6 space-y-4" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
          <Sk className="h-3.5 w-36 mb-2" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i}>
              <Sk className="h-3 w-24 mb-2" />
              <Sk className="h-11 w-full rounded-xl" />
            </div>
          ))}
        </div>
        <div className="rounded-2xl p-6 space-y-4" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
          <Sk className="h-3.5 w-28 mb-2" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <Sk className="h-3 w-20 mb-2" />
                <Sk className="h-11 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <Sk className="h-11 w-40 rounded-xl" />
          <Sk className="h-11 w-24 rounded-xl" />
        </div>
      </div>
    );
  }

  /* ── Analytics ───────────────────────────────── */
  if (type === 'analytics') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl p-4" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
              <Sk className="h-3 w-28 mb-3" />
              <Sk className="h-8 w-20 mb-1" />
              <Sk className="h-3 w-40" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl p-6" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
              <Sk className="h-4 w-40 mb-1" />
              <Sk className="h-3 w-56 mb-5" />
              <Sk className="h-[240px] w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ── Table (default) ─────────────────────────── */
  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <Sk className="h-6 w-52 mb-2" />
          <Sk className="h-3.5 w-28" />
        </div>
        <div className="flex gap-2">
          <Sk className="h-11 w-28 rounded-xl" />
          <Sk className="h-11 w-32 rounded-xl" />
        </div>
      </div>

      {/* Filter bar */}
      <div className="rounded-2xl p-4" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
        <div className="flex gap-3">
          <Sk className="h-11 flex-1 rounded-xl" />
          <Sk className="h-11 w-36 rounded-xl" />
          <Sk className="h-11 w-32 rounded-xl hidden sm:block" />
          <Sk className="h-11 w-32 rounded-xl hidden lg:block" />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #e1e8f4' }}>
        {/* Header */}
        <div className="flex items-center gap-4 px-5 py-3.5 border-b border-[#e1e8f4]"
          style={{ background: '#f8faff' }}>
          {['w-10','w-52','w-24','w-28','w-20','w-16'].map((w, i) => (
            <Sk key={i} className={`h-2.5 flex-shrink-0 ${w}`} />
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, i) => (
          <TableRowSkeleton key={i} />
        ))}
        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-[#e1e8f4]">
          <Sk className="h-3.5 w-40" />
          <div className="flex gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Sk key={i} className="h-9 w-9 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}