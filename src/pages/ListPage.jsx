// src/pages/ListPage.jsx
import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import recordService from '../services/recordService';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { useDebounce } from '../hooks/useDebounce';

const STATUS_OPTIONS = ['', 'PENDING', 'IN_PROGRESS', 'COMPLIANT', 'NON_COMPLIANT'];
const STATUS_LABELS  = {
  '': 'All Statuses',
  PENDING:       'Pending',
  IN_PROGRESS:   'In Progress',
  COMPLIANT:     'Compliant',
  NON_COMPLIANT: 'Non-Compliant',
};

/* ── Risk bar ───────────────────────────────────────────────── */
function RiskBar({ score }) {
  const pct = Math.min(100, Math.max(0, score || 0));
  const colour = pct >= 70 ? '#dc2626' : pct >= 40 ? '#d97706' : '#059669';
  const label  = pct >= 70 ? 'HIGH' : pct >= 40 ? 'MED' : 'LOW';
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="w-16 h-1.5 rounded-full overflow-hidden flex-shrink-0"
        style={{ background: '#e1e8f4' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, background: colour }}
        />
      </div>
      <span className="text-[12px] font-bold tabular-nums" style={{ color: colour }}>
        {pct}
      </span>
      <span
        className="text-[9px] font-bold px-1.5 py-0.5 rounded-full hidden lg:block"
        style={{ background: `${colour}14`, color: colour }}
      >
        {label}
      </span>
    </div>
  );
}

/* ── Sort icon ──────────────────────────────────────────────── */
function SortIcon({ active, dir }) {
  if (!active) return (
    <span className="ml-1 opacity-25 text-[10px]">⇅</span>
  );
  return (
    <span className="ml-1 text-[10px]" style={{ color: '#1B4F8A' }}>
      {dir === 'asc' ? '↑' : '↓'}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════ */
export default function ListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [records,       setRecords]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [totalPages,    setTotalPages]    = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [page,          setPage]          = useState(Number(searchParams.get('page'))  || 0);
  const [sortBy,        setSortBy]        = useState(searchParams.get('sortBy')  || 'createdAt');
  const [sortDir,       setSortDir]       = useState(searchParams.get('sortDir') || 'desc');
  const [exporting,     setExporting]     = useState(false);

  const [searchInput,  setSearchInput]  = useState(searchParams.get('q')      || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [dateFrom,     setDateFrom]     = useState(searchParams.get('from')   || '');
  const [dateTo,       setDateTo]       = useState(searchParams.get('to')     || '');

  const debouncedSearch = useDebounce(searchInput, 300);
  const hasFilters = debouncedSearch || statusFilter || dateFrom || dateTo;

  /* ── Fetch ─────────────────────────────────────────────── */
  const fetchRecords = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await recordService.search({
        q: debouncedSearch, status: statusFilter,
        from: dateFrom, to: dateTo,
        page, size: 10, sortBy, sortDir,
      });
      setRecords(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch {
      setError('Failed to load records. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, dateFrom, dateTo, page, sortBy, sortDir]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  /* ── Sync URL ──────────────────────────────────────────── */
  useEffect(() => {
    const p = {};
    if (debouncedSearch) p.q      = debouncedSearch;
    if (statusFilter)    p.status = statusFilter;
    if (dateFrom)        p.from   = dateFrom;
    if (dateTo)          p.to     = dateTo;
    if (page > 0)        p.page   = page;
    if (sortBy !== 'createdAt') p.sortBy  = sortBy;
    if (sortDir !== 'desc')     p.sortDir = sortDir;
    setSearchParams(p, { replace: true });
  }, [debouncedSearch, statusFilter, dateFrom, dateTo, page, sortBy, sortDir, setSearchParams]);

  const handleSort = col => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
    setPage(0);
  };

  const clearFilters = () => {
    setSearchInput(''); setStatusFilter(''); setDateFrom(''); setDateTo(''); setPage(0);
  };

  const handleExport = async () => {
    setExporting(true);
    try   { await recordService.exportCSV(); }
    catch { alert('Export failed. Please try again.'); }
    finally { setExporting(false); }
  };

  /* ── Sortable header ───────────────────────────────────── */
  const Th = ({ col, label, className = '' }) => (
    <th
      className={`px-4 py-3.5 text-left whitespace-nowrap select-none cursor-pointer transition-colors duration-100 ${className}`}
      style={{
        fontSize: '11px', fontWeight: 700, color: sortBy === col ? '#1B4F8A' : '#7a90b0',
        textTransform: 'uppercase', letterSpacing: '0.06em',
        background: '#f8faff', borderBottom: '1px solid #e1e8f4',
      }}
      onClick={() => handleSort(col)}
      onMouseEnter={e => { e.currentTarget.style.background = '#eef4ff'; e.currentTarget.style.color = '#1B4F8A'; }}
      onMouseLeave={e => { e.currentTarget.style.background = '#f8faff'; e.currentTarget.style.color = sortBy === col ? '#1B4F8A' : '#7a90b0'; }}
    >
      {label}<SortIcon active={sortBy === col} dir={sortDir} />
    </th>
  );

  /* ── Pagination helper ─────────────────────────────────── */
  const pageNumbers = () => {
    const total = totalPages;
    const cur   = page;
    const delta = 2;
    const range = [];
    for (let i = Math.max(0, cur - delta); i <= Math.min(total - 1, cur + delta); i++) {
      range.push(i);
    }
    return range;
  };

  /* ── Render ────────────────────────────────────────────── */
  return (
    <div className="space-y-5">

      {/* ── Page header ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold" style={{ color: '#0d1b2e' }}>
            Compliance Records
          </h1>
          <p className="text-[13px] mt-0.5" style={{ color: '#7a90b0' }}>
            {loading
              ? 'Loading records…'
              : `${totalElements} record${totalElements !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {/* Export */}
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn btn-secondary"
          >
            {exporting ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            )}
            <span className="hidden sm:block">{exporting ? 'Exporting…' : 'Export CSV'}</span>
          </button>
          {/* New */}
          <button
            onClick={() => navigate('/records/new')}
            className="btn btn-primary"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            New Record
          </button>
        </div>
      </div>

      {/* ── Filter bar ───────────────────────────────── */}
      <div
        className="rounded-2xl p-4"
        style={{ background: '#ffffff', border: '1px solid #e1e8f4', boxShadow: '0 1px 3px rgba(13,27,46,0.05)' }}
      >
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4" style={{ color: '#aabace' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search by title, category, description…"
              value={searchInput}
              onChange={e => { setSearchInput(e.target.value); setPage(0); }}
              className="input pl-10"
            />
          </div>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(0); }}
            className="input sm:w-44"
            style={{ appearance: 'auto' }}
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>

          {/* Date range */}
          <input
            type="date"
            value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setPage(0); }}
            className="input hidden lg:block lg:w-40"
            title="From date"
          />
          <input
            type="date"
            value={dateTo}
            onChange={e => { setDateTo(e.target.value); setPage(0); }}
            className="input hidden lg:block lg:w-40"
            title="To date"
          />

          {/* Clear */}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="btn btn-ghost flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear
            </button>
          )}
        </div>

        {/* Active filter chips */}
        {hasFilters && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3" style={{ borderTop: '1px solid #f0f4fa' }}>
            {debouncedSearch && (
              <span className="flex items-center gap-1.5 text-[12px] px-3 py-1 rounded-full font-medium"
                style={{ background: 'rgba(27,79,138,0.08)', color: '#1B4F8A', border: '1px solid rgba(27,79,138,0.2)' }}>
                Search: "{debouncedSearch}"
                <button onClick={() => setSearchInput('')} className="ml-0.5 hover:text-red-500 transition-colors">×</button>
              </span>
            )}
            {statusFilter && (
              <span className="flex items-center gap-1.5 text-[12px] px-3 py-1 rounded-full font-medium"
                style={{ background: 'rgba(27,79,138,0.08)', color: '#1B4F8A', border: '1px solid rgba(27,79,138,0.2)' }}>
                {STATUS_LABELS[statusFilter]}
                <button onClick={() => setStatusFilter('')} className="ml-0.5 hover:text-red-500 transition-colors">×</button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Table ────────────────────────────────────── */}
      {loading ? (
        <LoadingSkeleton type="table" rows={8} />
      ) : error ? (
        <div className="rounded-2xl p-6 text-center" style={{ background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.15)' }}>
          <p className="text-[14px] text-red-600 mb-3">{error}</p>
          <button onClick={fetchRecords} className="btn btn-danger btn-sm">Retry</button>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-2xl overflow-hidden" style={{ background: '#ffffff', border: '1px solid #e1e8f4' }}>
          <EmptyState
            variant={hasFilters ? 'search' : 'records'}
            onCta={hasFilters ? clearFilters : undefined}
            cta={hasFilters ? 'Clear Filters' : undefined}
          />
        </div>
      ) : (
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: '#ffffff', border: '1px solid #e1e8f4', boxShadow: '0 1px 3px rgba(13,27,46,0.05)' }}
        >
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <Th col="id"        label="#"        className="w-14" />
                  <Th col="title"     label="Title" />
                  <Th col="status"    label="Status" />
                  <Th col="category"  label="Category"  className="hidden md:table-cell" />
                  <Th col="riskScore" label="Risk"      className="hidden sm:table-cell" />
                  <Th col="dueDate"   label="Due Date"  className="hidden lg:table-cell" />
                  <th
                    className="px-4 py-3.5 text-right"
                    style={{ fontSize: '11px', fontWeight: 700, color: '#7a90b0', textTransform: 'uppercase', letterSpacing: '0.06em', background: '#f8faff', borderBottom: '1px solid #e1e8f4' }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr
                    key={record.id}
                    className="group cursor-pointer"
                    onClick={() => navigate(`/records/${record.id}`)}
                  >
                    {/* ID */}
                    <td className="px-4 py-4">
                      <span className="text-[12px] font-mono font-medium" style={{ color: '#aabace' }}>
                        #{record.id}
                      </span>
                    </td>
                    {/* Title */}
                    <td className="px-4 py-4 max-w-[240px]">
                      <p
                        className="text-[13.5px] font-semibold line-clamp-1 transition-colors duration-100 group-hover:text-[#1B4F8A]"
                        style={{ color: '#0d1b2e' }}
                      >
                        {record.title}
                      </p>
                      {record.assignedTo && (
                        <p className="text-[11px] mt-0.5" style={{ color: '#aabace' }}>
                          {record.assignedTo}
                        </p>
                      )}
                    </td>
                    {/* Status */}
                    <td className="px-4 py-4">
                      <StatusBadge status={record.status} size="sm" />
                    </td>
                    {/* Category */}
                    <td className="px-4 py-4 hidden md:table-cell">
                      <span className="text-[13px]" style={{ color: '#3d5270' }}>
                        {record.category}
                      </span>
                    </td>
                    {/* Risk */}
                    <td className="px-4 py-4 hidden sm:table-cell">
                      <RiskBar score={record.riskScore} />
                    </td>
                    {/* Due date */}
                    <td className="px-4 py-4 hidden lg:table-cell">
                      {record.dueDate ? (
                        (() => {
                          const days = Math.ceil((new Date(record.dueDate) - new Date()) / 86400000);
                          return (
                            <div>
                              <p className="text-[13px]" style={{ color: '#3d5270' }}>
                                {new Date(record.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </p>
                              {days < 0 ? (
                                <p className="text-[10px] font-bold text-red-500">{Math.abs(days)}d overdue</p>
                              ) : days <= 14 ? (
                                <p className="text-[10px] font-bold text-amber-500">{days}d left</p>
                              ) : null}
                            </div>
                          );
                        })()
                      ) : (
                        <span style={{ color: '#aabace' }}>—</span>
                      )}
                    </td>
                    {/* Actions */}
                    <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/records/${record.id}`)}
                          className="p-2 rounded-xl transition-all duration-150 min-h-[36px] min-w-[36px] flex items-center justify-center"
                          style={{ color: '#aabace' }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#eef4ff'; e.currentTarget.style.color = '#1B4F8A'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#aabace'; }}
                          title="View record"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => navigate(`/records/${record.id}/edit`)}
                          className="p-2 rounded-xl transition-all duration-150 min-h-[36px] min-w-[36px] flex items-center justify-center"
                          style={{ color: '#aabace' }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#fff9ec'; e.currentTarget.style.color = '#d97706'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#aabace'; }}
                          title="Edit record"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ────────────────────────────── */}
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4"
            style={{ borderTop: '1px solid #e1e8f4' }}
          >
            <p className="text-[12px]" style={{ color: '#7a90b0' }}>
              Page {page + 1} of {totalPages} · {totalElements} total records
            </p>
            <div className="flex items-center gap-1.5">
              {/* First */}
              <button
                onClick={() => setPage(0)} disabled={page === 0}
                className="p-2 rounded-lg min-h-[36px] min-w-[36px] flex items-center justify-center text-[13px] transition-all disabled:opacity-30"
                style={{ border: '1px solid #e1e8f4', color: '#3d5270', background: '#ffffff' }}
                onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = '#eef4ff')}
                onMouseLeave={e => (e.currentTarget.style.background = '#ffffff')}
              >«</button>
              {/* Prev */}
              <button
                onClick={() => setPage(p => p - 1)} disabled={page === 0}
                className="px-3 py-2 rounded-lg min-h-[36px] flex items-center text-[13px] transition-all disabled:opacity-30"
                style={{ border: '1px solid #e1e8f4', color: '#3d5270', background: '#ffffff' }}
                onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = '#eef4ff')}
                onMouseLeave={e => (e.currentTarget.style.background = '#ffffff')}
              >← Prev</button>

              {/* Page numbers */}
              {pageNumbers().map(pg => (
                <button
                  key={pg}
                  onClick={() => setPage(pg)}
                  className="w-9 h-9 rounded-lg text-[13px] font-semibold transition-all flex items-center justify-center"
                  style={{
                    background: pg === page ? '#1B4F8A' : '#ffffff',
                    color:      pg === page ? '#ffffff' : '#3d5270',
                    border:     pg === page ? 'none' : '1px solid #e1e8f4',
                    boxShadow:  pg === page ? '0 2px 8px rgba(27,79,138,0.30)' : 'none',
                  }}
                >
                  {pg + 1}
                </button>
              ))}

              {/* Next */}
              <button
                onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}
                className="px-3 py-2 rounded-lg min-h-[36px] flex items-center text-[13px] transition-all disabled:opacity-30"
                style={{ border: '1px solid #e1e8f4', color: '#3d5270', background: '#ffffff' }}
                onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = '#eef4ff')}
                onMouseLeave={e => (e.currentTarget.style.background = '#ffffff')}
              >Next →</button>
              {/* Last */}
              <button
                onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}
                className="p-2 rounded-lg min-h-[36px] min-w-[36px] flex items-center justify-center text-[13px] transition-all disabled:opacity-30"
                style={{ border: '1px solid #e1e8f4', color: '#3d5270', background: '#ffffff' }}
                onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = '#eef4ff')}
                onMouseLeave={e => (e.currentTarget.style.background = '#ffffff')}
              >»</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}