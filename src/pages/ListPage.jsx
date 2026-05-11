// src/pages/ListPage.jsx
import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import recordService from '../services/recordService';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import { useDebounce } from '../hooks/useDebounce';

const STATUS_OPTIONS = ['', 'PENDING', 'IN_PROGRESS', 'COMPLIANT', 'NON_COMPLIANT'];
const STATUS_LABELS  = { '': 'All Statuses', PENDING: 'Pending', IN_PROGRESS: 'In Progress', COMPLIANT: 'Compliant', NON_COMPLIANT: 'Non-Compliant' };

function RiskBar({ score }) {
  const pct = Math.min(100, Math.max(0, score || 0));
  const colour = pct >= 70 ? 'bg-red-400' : pct >= 40 ? 'bg-amber-400' : 'bg-emerald-400';
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${colour}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 tabular-nums">{pct}</span>
    </div>
  );
}

function SortIcon({ active, dir }) {
  if (!active) return <span className="text-gray-300 ml-1">↕</span>;
  return <span className="text-[#1B4F8A] ml-1">{dir === 'asc' ? '↑' : '↓'}</span>;
}

export default function ListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(Number(searchParams.get('page')) || 0);
  const [sortBy, setSortBy]   = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortDir, setSortDir] = useState(searchParams.get('sortDir') || 'desc');
  const [exporting, setExporting] = useState(false);

  const [searchInput, setSearchInput]     = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter]   = useState(searchParams.get('status') || '');
  const [dateFrom, setDateFrom]           = useState(searchParams.get('from') || '');
  const [dateTo, setDateTo]               = useState(searchParams.get('to') || '');

  const debouncedSearch = useDebounce(searchInput, 300);
  const hasFilters = debouncedSearch || statusFilter || dateFrom || dateTo;

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recordService.search({
        q: debouncedSearch, status: statusFilter, from: dateFrom, to: dateTo,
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

  // Sync URL params
  useEffect(() => {
    const params = {};
    if (debouncedSearch) params.q = debouncedSearch;
    if (statusFilter) params.status = statusFilter;
    if (dateFrom) params.from = dateFrom;
    if (dateTo) params.to = dateTo;
    if (page > 0) params.page = page;
    if (sortBy !== 'createdAt') params.sortBy = sortBy;
    if (sortDir !== 'desc') params.sortDir = sortDir;
    setSearchParams(params, { replace: true });
  }, [debouncedSearch, statusFilter, dateFrom, dateTo, page, sortBy, sortDir, setSearchParams]);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
    setPage(0);
  };

  const clearFilters = () => {
    setSearchInput(''); setStatusFilter(''); setDateFrom(''); setDateTo(''); setPage(0);
  };

  const handleExport = async () => {
    setExporting(true);
    try { await recordService.exportCSV(); }
    catch { alert('Export failed. Please try again.'); }
    finally { setExporting(false); }
  };

  const Th = ({ col, label, className = '' }) => (
    <th
      className={`px-4 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-50 select-none transition-colors ${className}`}
      onClick={() => handleSort(col)}
    >
      {label}<SortIcon active={sortBy === col} dir={sortDir} />
    </th>
  );

  return (
    <div>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Compliance Records</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {loading ? 'Loading…' : `${totalElements} record${totalElements !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-40 min-h-[44px]"
          >
            {exporting ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            )}
            {exporting ? 'Exporting…' : 'Export CSV'}
          </button>
          <button
            onClick={() => navigate('/records/new')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#1B4F8A] text-white text-sm font-semibold rounded-xl hover:bg-[#163d6b] transition-colors min-h-[44px]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Record
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search records…"
              value={searchInput}
              onChange={e => { setSearchInput(e.target.value); setPage(0); }}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A] focus:border-transparent transition min-h-[44px]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(0); }}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#1B4F8A] focus:border-transparent transition bg-white min-h-[44px]"
          >
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setPage(0); }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#1B4F8A] focus:border-transparent transition min-h-[44px]"
          />
          <input
            type="date"
            value={dateTo}
            onChange={e => { setDateTo(e.target.value); setPage(0); }}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#1B4F8A] focus:border-transparent transition min-h-[44px]"
          />
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2.5 text-sm text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-50 transition-colors min-h-[44px] flex-shrink-0"
            >
              Clear ✕
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSkeleton type="table" rows={8} />
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
          <p className="text-red-600 text-sm">{error}</p>
          <button onClick={fetchRecords} className="mt-3 text-sm text-red-600 underline">Retry</button>
        </div>
      ) : records.length === 0 ? (
        <EmptyState message={hasFilters ? 'No records match your filters.' : 'No compliance records yet.'} showCreate={!hasFilters} />
      ) : (
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <Th col="id" label="#" className="w-14" />
                  <Th col="title" label="Title" />
                  <Th col="status" label="Status" />
                  <Th col="category" label="Category" className="hidden md:table-cell" />
                  <Th col="riskScore" label="Risk" className="hidden sm:table-cell" />
                  <Th col="dueDate" label="Due Date" className="hidden lg:table-cell" />
                  <th className="px-4 py-3.5 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {records.map(record => (
                  <tr
                    key={record.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer group"
                    onClick={() => navigate(`/records/${record.id}`)}
                  >
                    <td className="px-4 py-4 text-sm text-gray-300 font-mono">#{record.id}</td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-semibold text-gray-800 group-hover:text-[#1B4F8A] transition-colors line-clamp-1">
                        {record.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{record.assignedTo}</p>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={record.status} size="sm" />
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <span className="text-sm text-gray-500">{record.category}</span>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell">
                      <RiskBar score={record.riskScore} />
                    </td>
                    <td className="px-4 py-4 hidden lg:table-cell">
                      <span className="text-sm text-gray-500">
                        {record.dueDate ? new Date(record.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/records/${record.id}`)}
                          className="p-2 text-gray-400 hover:text-[#1B4F8A] rounded-lg hover:bg-blue-50 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                          title="View"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => navigate(`/records/${record.id}/edit`)}
                          className="p-2 text-gray-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="border-t border-gray-100 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-gray-400">
              Page {page + 1} of {totalPages} · {totalElements} records
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(0)}
                disabled={page === 0}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors min-h-[44px] min-w-[44px]"
              >«</button>
              <button
                onClick={() => setPage(p => p - 1)}
                disabled={page === 0}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors min-h-[44px]"
              >← Prev</button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pg = Math.max(0, Math.min(totalPages - 5, page - 2)) + i;
                  return (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors min-h-[44px] min-w-[44px] ${
                        pg === page ? 'bg-[#1B4F8A] text-white' : 'text-gray-500 hover:bg-gray-50 border border-gray-200'
                      }`}
                    >{pg + 1}</button>
                  );
                })}
              </div>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={page >= totalPages - 1}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors min-h-[44px]"
              >Next →</button>
              <button
                onClick={() => setPage(totalPages - 1)}
                disabled={page >= totalPages - 1}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors min-h-[44px] min-w-[44px]"
              >»</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}