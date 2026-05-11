// src/services/recordService.js
// Uses MOCK_RECORDS_DATA from mockData.js for in-memory CRUD.
// When the Java backend is ready, swap each method to use api.get/post/put/delete.

import { MOCK_RECORDS_DATA, computeStats } from '../mock/mockData';

// ─── In-memory store (survives page interactions, resets on browser refresh) ──
let _records = [...MOCK_RECORDS_DATA];
let _nextId  = Math.max(..._records.map(r => r.id)) + 1;

// ─── Helper: simulate network delay ──────────────────────────────────────────
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// ─── Helper: filter ───────────────────────────────────────────────────────────
function applyFilters(records, { q = '', status = '', from = '', to = '' } = {}) {
  return records.filter(r => {
    const matchQ = !q
      || r.title.toLowerCase().includes(q.toLowerCase())
      || (r.description || '').toLowerCase().includes(q.toLowerCase())
      || (r.category    || '').toLowerCase().includes(q.toLowerCase());
    const matchStatus = !status || r.status === status;
    const matchFrom   = !from   || new Date(r.createdAt) >= new Date(from);
    const matchTo     = !to     || new Date(r.createdAt) <= new Date(to + 'T23:59:59');
    return matchQ && matchStatus && matchFrom && matchTo;
  });
}

// ─── Helper: sort ─────────────────────────────────────────────────────────────
function applySort(records, sortBy = 'createdAt', sortDir = 'desc') {
  return [...records].sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];
    if (typeof valA === 'string' && valA.includes('-')) {
      valA = new Date(valA).getTime();
      valB = new Date(valB).getTime();
    }
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortDir === 'asc' ? valA - valB : valB - valA;
    }
    const strA = String(valA ?? '').toLowerCase();
    const strB = String(valB ?? '').toLowerCase();
    if (strA < strB) return sortDir === 'asc' ? -1 : 1;
    if (strA > strB) return sortDir === 'asc' ? 1  : -1;
    return 0;
  });
}

// ─── Helper: paginate ─────────────────────────────────────────────────────────
function paginate(records, page = 0, size = 10) {
  const totalElements = records.length;
  const totalPages    = Math.ceil(totalElements / size) || 1;
  const content       = records.slice(page * size, page * size + size);
  return {
    content,
    totalElements,
    totalPages,
    number: page,
    size,
    first: page === 0,
    last:  page >= totalPages - 1,
  };
}

// ─── Helper: build monthly trend data from actual record dates ────────────────
function buildMonthlyData(records, numMonths) {
  const now = new Date();
  const months = [];

  for (let i = numMonths - 1; i >= 0; i--) {
    const d     = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });

    const monthRecs = records.filter(r => {
      const rd = new Date(r.createdAt);
      return rd.getFullYear() === d.getFullYear() && rd.getMonth() === d.getMonth();
    });

    months.push({
      month:        label,
      count:        monthRecs.length,
      compliant:    monthRecs.filter(r => r.status === 'COMPLIANT').length,
      nonCompliant: monthRecs.filter(r => r.status === 'NON_COMPLIANT').length,
      inProgress:   monthRecs.filter(r => r.status === 'IN_PROGRESS').length,
      pending:      monthRecs.filter(r => r.status === 'PENDING').length,
    });
  }

  return months;
}

// ─── Helper: avg risk score per category ──────────────────────────────────────
function buildAvgRiskByCategory(records) {
  const catMap = {};
  records.forEach(r => {
    if (!catMap[r.category]) catMap[r.category] = { sum: 0, count: 0 };
    catMap[r.category].sum   += r.riskScore || 0;
    catMap[r.category].count += 1;
  });
  return Object.entries(catMap)
    .map(([name, { sum, count }]) => ({
      name,
      avgRisk: Math.round(sum / count),
      count,
    }))
    .sort((a, b) => b.avgRisk - a.avgRisk);
}

// ═══════════════════════════════════════════════════════════════════════════════
const recordService = {

  // ── GET all (paginated + sorted) ──────────────────────────────────────────
  async getAll({ page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = {}) {
    await delay();
    return paginate(applySort(_records, sortBy, sortDir), page, size);
  },

  // ── GET search (filtered + paginated + sorted) ────────────────────────────
  async search({
    q = '', status = '', from = '', to = '',
    page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc',
  } = {}) {
    await delay();
    const filtered = applyFilters(_records, { q, status, from, to });
    return paginate(applySort(filtered, sortBy, sortDir), page, size);
  },

  // ── GET by ID ─────────────────────────────────────────────────────────────
  async getById(id) {
    await delay(200);
    const record = _records.find(r => r.id === Number(id));
    if (!record) throw new Error('Record not found');
    return { ...record };
  },

  // ── POST create ───────────────────────────────────────────────────────────
  async create(data) {
    await delay(400);
    const now = new Date().toISOString();
    const newRecord = {
      ...data,
      id:        _nextId++,
      riskScore: data.riskScore ? Number(data.riskScore) : null,
      createdAt: now,
      updatedAt: now,
    };
    _records = [newRecord, ..._records];
    return { ...newRecord };
  },

  // ── PUT update ────────────────────────────────────────────────────────────
  async update(id, data) {
    await delay(400);
    const index = _records.findIndex(r => r.id === Number(id));
    if (index === -1) throw new Error('Record not found');
    const updated = {
      ..._records[index],
      ...data,
      id:        Number(id),
      riskScore: data.riskScore ? Number(data.riskScore) : _records[index].riskScore,
      updatedAt: new Date().toISOString(),
    };
    _records = [..._records.slice(0, index), updated, ..._records.slice(index + 1)];
    return { ...updated };
  },

  // ── DELETE (removes from in-memory store) ─────────────────────────────────
  async delete(id) {
    await delay(300);
    const index = _records.findIndex(r => r.id === Number(id));
    if (index === -1) throw new Error('Record not found');
    _records = _records.filter(r => r.id !== Number(id));
    return { success: true };
  },

  // ── GET stats (Dashboard + Analytics) ────────────────────────────────────
  async getStats({ months = '6' } = {}) {
    await delay(300);

    const numMonths = Number(months);

    // ── Dynamic monthly breakdown using actual record createdAt dates ───────
    const byMonth = buildMonthlyData(_records, numMonths);

    // ── Average risk score per category (sorted high → low) ─────────────────
    const avgRiskByCategory = buildAvgRiskByCategory(_records);

    // ── Risk bands (full dataset) ─────────────────────────────────────────
    const riskLow    = _records.filter(r => (r.riskScore ?? 0) <= 30).length;
    const riskMedium = _records.filter(r => (r.riskScore ?? 0) > 30 && (r.riskScore ?? 0) < 70).length;
    const riskHigh   = _records.filter(r => (r.riskScore ?? 0) >= 70).length;

    // ── Overdue count ─────────────────────────────────────────────────────
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdueCount = _records.filter(
      r => r.dueDate && new Date(r.dueDate) < today && r.status !== 'COMPLIANT',
    ).length;

    // ── KPI totals from full dataset ──────────────────────────────────────
    const base = computeStats(_records);

    return {
      ...base,
      byMonth,
      avgRiskByCategory,
      riskLow,
      riskMedium,
      riskHigh,
      overdueCount,
    };
  },

  // ── GET upcoming due dates (next `days` calendar days, non-compliant) ─────
  async getUpcoming({ days = 30, limit = 5 } = {}) {
    await delay(150);
    const today  = new Date();
    today.setHours(0, 0, 0, 0);
    const cutoff = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);

    return _records
      .filter(r =>
        r.dueDate &&
        r.status !== 'COMPLIANT' &&
        new Date(r.dueDate) >= today &&
        new Date(r.dueDate) <= cutoff,
      )
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, limit)
      .map(r => ({ ...r }));
  },

  // ── Export CSV ────────────────────────────────────────────────────────────
  async exportCSV() {
    await delay(400);
    const headers = ['ID', 'Title', 'Status', 'Category', 'Risk Score', 'Due Date', 'Created At', 'Description'];
    const rows = _records.map(r => [
      r.id,
      `"${(r.title       || '').replace(/"/g, '""')}"`,
      r.status,
      r.category,
      r.riskScore ?? '',
      r.dueDate   || '',
      r.createdAt ? r.createdAt.slice(0, 10) : '',
      `"${(r.description || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    return new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  },
};

// Both named and default export so all pages work regardless of import style
export { recordService };
export default recordService;