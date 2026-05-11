// src/pages/DetailPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import recordService from '../services/recordService';
import LoadingSkeleton from '../components/LoadingSkeleton';
import StatusBadge from '../components/StatusBadge';
import AiPanel from '../components/AiPanel';

function Field({ label, value, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      {children || <p className="text-sm text-gray-800 font-medium">{value || '—'}</p>}
    </div>
  );
}

function RiskMeter({ score }) {
  const pct = Math.min(100, Math.max(0, score || 0));
  const colour = pct >= 70 ? 'text-red-600' : pct >= 40 ? 'text-amber-600' : 'text-emerald-600';
  const barColour = pct >= 70 ? 'bg-red-400' : pct >= 40 ? 'bg-amber-400' : 'bg-emerald-400';
  const label = pct >= 70 ? 'High Risk' : pct >= 40 ? 'Medium Risk' : 'Low Risk';

  return (
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Risk Score</p>
      <div className="flex items-center gap-3">
        <span className={`text-2xl font-bold ${colour}`}>{pct}</span>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className={`text-xs font-medium ${colour}`}>{label}</span>
            <span className="text-xs text-gray-300">/100</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${barColour}`} style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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
      setShowDeleteConfirm(false);
    }
  };

  if (loading) return <LoadingSkeleton type="detail" />;

  if (!record) {
    return (
      <div className="text-center py-20">
        <h2 className="text-lg font-semibold text-gray-700 mb-2">Record not found</h2>
        <button onClick={() => navigate('/records')} className="text-sm text-[#1B4F8A] hover:underline">
          Back to Records
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <button
        onClick={() => navigate('/records')}
        className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-[#1B4F8A] transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Records
      </button>

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge status={record.status} />
              <span className="text-xs text-gray-300 font-mono">#{record.id}</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">{record.title}</h1>
            <p className="text-sm text-gray-400 mt-1">
              Created {new Date(record.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              {record.assignedTo && ` · Assigned to ${record.assignedTo}`}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => navigate(`/records/${id}/edit`)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors min-h-[44px]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-red-100 text-red-500 text-sm font-medium rounded-xl hover:bg-red-50 transition-colors min-h-[44px]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-sm font-bold text-gray-800 mb-5">Record Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Field label="Category" value={record.category} />
          <Field label="Status">
            <StatusBadge status={record.status} />
          </Field>
          <div className="sm:col-span-2">
            <RiskMeter score={record.riskScore} />
          </div>
          <Field
            label="Due Date"
            value={record.dueDate
              ? new Date(record.dueDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
              : 'Not set'}
          />
          <Field
            label="Last Updated"
            value={new Date(record.updatedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          />
          {record.description && (
            <div className="sm:col-span-2">
              <Field label="Description">
                <p className="text-sm text-gray-600 leading-relaxed">{record.description}</p>
              </Field>
            </div>
          )}
        </div>
      </div>

      {/* Audit mini-log */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-sm font-bold text-gray-800 mb-4">Audit Trail</h2>
        <div className="space-y-3">
          {[
            { action: 'Record created', time: record.createdAt, by: record.assignedTo || 'System' },
            record.updatedAt !== record.createdAt && { action: 'Record updated', time: record.updatedAt, by: record.assignedTo || 'System' },
          ].filter(Boolean).map((entry, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#1B4F8A] flex-shrink-0" />
              <div className="flex-1 flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-700">{entry.action}</span>
                <span className="text-gray-400 text-xs flex-shrink-0">
                  {new Date(entry.time).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {entry.by}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Panel */}
      <AiPanel record={record} />

      {/* Delete confirmation overlay */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-gray-800 text-center mb-1">Delete Record?</h3>
            <p className="text-sm text-gray-400 text-center mb-5">
              This will permanently delete "<strong className="text-gray-600">{record.title}</strong>". This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors min-h-[44px]"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2.5 bg-red-500 text-white text-sm font-semibold rounded-xl hover:bg-red-600 disabled:opacity-50 transition-colors min-h-[44px]"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}