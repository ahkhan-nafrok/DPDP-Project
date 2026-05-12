// src/pages/DetailPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import recordService from '../services/recordService';
import LoadingSkeleton from '../components/LoadingSkeleton';
import StatusBadge from '../components/StatusBadge';
import AiPanel from '../components/AiPanel';

/* ── Field ──────────────────────────────────────────────────── */
function Field({ label, children }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.07em] mb-1.5" style={{ color: '#aabace' }}>
        {label}
      </p>
      <div className="text-[14px] font-medium" style={{ color: '#0d1b2e' }}>
        {children}
      </div>
    </div>
  );
}

/* ── Risk meter ─────────────────────────────────────────────── */
function RiskMeter({ score }) {
  const pct    = Math.min(100, Math.max(0, score || 0));
  const colour = pct >= 70 ? '#dc2626' : pct >= 40 ? '#d97706' : '#059669';
  const bg     = pct >= 70 ? 'rgba(220,38,38,0.08)'   : pct >= 40 ? 'rgba(217,119,6,0.08)'  : 'rgba(5,150,105,0.08)';
  const border = pct >= 70 ? 'rgba(220,38,38,0.2)'    : pct >= 40 ? 'rgba(217,119,6,0.2)'   : 'rgba(5,150,105,0.2)';
  const label  = pct >= 70 ? 'High Risk'              : pct >= 40 ? 'Medium Risk'            : 'Low Risk';

  return (
    <div className="sm:col-span-2">
      <p className="text-[11px] font-bold uppercase tracking-[0.07em] mb-3" style={{ color: '#aabace' }}>
        Risk Score
      </p>
      <div
        className="flex items-center gap-4 p-4 rounded-xl"
        style={{ background: bg, border: `1px solid ${border}` }}
      >
        {/* Score circle */}
        <div
          className="flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: colour, boxShadow: `0 4px 16px ${colour}40` }}
        >
          <span className="text-[20px] font-bold text-white leading-none">{pct}</span>
        </div>
        {/* Bar */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-bold" style={{ color: colour }}>{label}</span>
            <span className="text-[11px]" style={{ color: '#aabace' }}>out of 100</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.08)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: `linear-gradient(90deg,${colour}cc,${colour})` }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            {['0', '25', '50', '75', '100'].map(v => (
              <span key={v} className="text-[10px]" style={{ color: '#aabace' }}>{v}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
export default function DetailPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const [record,   setRecord]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDel,  setShowDel]  = useState(false);

  useEffect(() => {
    recordService.getById(id)
      .then(setRecord)
      .catch(() => setRecord(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await recordService.delete(id);
      navigate('/records', { replace: true });
    } catch {
      alert('Delete failed. Please try again.');
      setDeleting(false);
      setShowDel(false);
    }
  };

  if (loading) return <LoadingSkeleton type="detail" />;

  if (!record) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: '#eef4ff', border: '1px solid #dce8ff' }}>
          <svg className="w-8 h-8 text-[#1B4F8A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h2 className="text-[16px] font-bold mb-2" style={{ color: '#0d1b2e' }}>Record not found</h2>
        <p className="text-[13px] mb-4" style={{ color: '#7a90b0' }}>This record may have been deleted.</p>
        <button onClick={() => navigate('/records')} className="btn btn-primary btn-sm">
          ← Back to Records
        </button>
      </div>
    );
  }

  const riskScore = record.riskScore || 0;
  const riskColour = riskScore >= 70 ? '#dc2626' : riskScore >= 40 ? '#d97706' : '#059669';

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-up">

      {/* ── Breadcrumb ───────────────────────────────── */}
      <button
        onClick={() => navigate('/records')}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors duration-150 group"
        style={{ color: '#7a90b0' }}
        onMouseEnter={e => e.currentTarget.style.color = '#1B4F8A'}
        onMouseLeave={e => e.currentTarget.style.color = '#7a90b0'}
      >
        <svg className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Records
      </button>

      {/* ── Hero header card ──────────────────────────── */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ border: '1px solid #e1e8f4', boxShadow: '0 2px 8px rgba(13,27,46,0.07)' }}
      >
        {/* Gradient top bar */}
        <div
          className="h-1.5"
          style={{ background: `linear-gradient(90deg, ${riskColour}80, ${riskColour})` }}
        />
        <div className="p-6" style={{ background: 'linear-gradient(135deg,#f8faff 0%,#ffffff 60%)' }}>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 mb-3 flex-wrap">
                <StatusBadge status={record.status} />
                <span
                  className="text-[11px] font-mono px-2 py-0.5 rounded-lg"
                  style={{ background: '#eef4ff', color: '#7a90b0', border: '1px solid #dce8ff' }}
                >
                  #{record.id}
                </span>
                {record.category && (
                  <span
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ background: 'rgba(27,79,138,0.07)', color: '#1B4F8A', border: '1px solid rgba(27,79,138,0.15)' }}
                  >
                    {record.category}
                  </span>
                )}
              </div>
              <h1 className="text-[20px] font-bold leading-snug" style={{ color: '#0d1b2e' }}>
                {record.title}
              </h1>
              <p className="text-[13px] mt-1.5" style={{ color: '#7a90b0' }}>
                Created {new Date(record.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                {record.assignedTo && ` · Assigned to ${record.assignedTo}`}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => navigate(`/records/${id}/edit`)}
                className="btn btn-secondary"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </button>
              <button
                onClick={() => setShowDel(true)}
                className="btn btn-danger"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Details grid ─────────────────────────────── */}
      <div
        className="rounded-2xl p-6"
        style={{ background: '#ffffff', border: '1px solid #e1e8f4', boxShadow: '0 1px 3px rgba(13,27,46,0.05)' }}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.07em] mb-5 pb-4"
          style={{ color: '#7a90b0', borderBottom: '1px solid #f0f4fa' }}>
          Record Details
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Field label="Category">
            <span>{record.category || '—'}</span>
          </Field>
          <Field label="Status">
            <StatusBadge status={record.status} />
          </Field>
          <RiskMeter score={record.riskScore} />
          <Field label="Due Date">
            {record.dueDate ? (
              <div>
                <span>
                  {new Date(record.dueDate).toLocaleDateString('en-IN', {
                    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                  })}
                </span>
                {(() => {
                  const days = Math.ceil((new Date(record.dueDate) - new Date()) / 86400000);
                  if (days < 0)
                    return <span className="ml-2 text-[11px] font-bold text-red-500">({Math.abs(days)}d overdue)</span>;
                  if (days <= 14)
                    return <span className="ml-2 text-[11px] font-bold text-amber-500">({days}d left)</span>;
                  return null;
                })()}
              </div>
            ) : '—'}
          </Field>
          <Field label="Last Updated">
            {new Date(record.updatedAt).toLocaleString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </Field>
          {record.description && (
            <div className="sm:col-span-2">
              <Field label="Description">
                <p className="text-[14px] leading-relaxed text-text-secondary">{record.description}</p>
              </Field>
            </div>
          )}
        </div>
      </div>

      {/* ── Audit trail ──────────────────────────────── */}
      <div
        className="rounded-2xl p-6"
        style={{ background: '#ffffff', border: '1px solid #e1e8f4', boxShadow: '0 1px 3px rgba(13,27,46,0.05)' }}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.07em] mb-5 pb-4"
          style={{ color: '#7a90b0', borderBottom: '1px solid #f0f4fa' }}>
          Audit Trail
        </p>
        <div className="space-y-4">
          {[
            { action: 'Record created',                     time: record.createdAt,  by: record.assignedTo || 'System', icon: '🟢' },
            record.updatedAt !== record.createdAt
              ? { action: 'Record last updated',            time: record.updatedAt,  by: record.assignedTo || 'System', icon: '🔵' }
              : null,
          ].filter(Boolean).map((entry, i, arr) => (
            <div key={i} className="flex items-start gap-3">
              {/* Timeline line */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-[14px]"
                  style={{ background: '#eef4ff', border: '1px solid #dce8ff' }}
                >
                  {entry.icon}
                </div>
                {i < arr.length - 1 && (
                  <div className="w-px flex-1 min-h-[16px] mt-1" style={{ background: '#e1e8f4' }} />
                )}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <p className="text-[13.5px] font-semibold" style={{ color: '#0d1b2e' }}>{entry.action}</p>
                <p className="text-[12px] mt-0.5" style={{ color: '#7a90b0' }}>
                  {new Date(entry.time).toLocaleString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })} · {entry.by}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── AI Panel ─────────────────────────────────── */}
      <AiPanel record={record} />

      {/* ── Delete modal ─────────────────────────────── */}
      {showDel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(9,30,56,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowDel(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl overflow-hidden animate-scale-in"
            style={{
              background: '#ffffff',
              boxShadow: '0 32px 80px rgba(0,0,0,0.35)',
              border: '1px solid rgba(255,255,255,0.5)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Red top bar */}
            <div className="h-1.5" style={{ background: 'linear-gradient(90deg,#dc2626,#f87171)' }} />
            <div className="p-6 text-center">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)' }}
              >
                <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-[17px] font-bold mb-1.5" style={{ color: '#0d1b2e' }}>Delete Record?</h3>
              <p className="text-[13px] mb-6 leading-relaxed" style={{ color: '#7a90b0' }}>
                This will permanently delete{' '}
                <span className="font-semibold" style={{ color: '#0d1b2e' }}>"{record.title}"</span>.
                {' '}This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDel(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="btn flex-1 text-white font-bold"
                  style={{
                    background: 'linear-gradient(135deg,#dc2626,#b91c1c)',
                    boxShadow: '0 2px 8px rgba(220,38,38,0.30)',
                  }}
                >
                  {deleting ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Deleting…
                    </>
                  ) : 'Delete Record'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}