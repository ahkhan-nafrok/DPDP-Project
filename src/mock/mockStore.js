// src/mock/mockStore.js
// Central in-memory store — simulates the Spring Boot backend while it's being built.
// All services import from here. Remove this file and update services when backend is ready.

const CATEGORIES = [
  'Data Collection',
  'Data Storage',
  'Data Processing',
  'Data Breach',
  'Consent Management',
  'Third Party Sharing',
];

const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLIANT', 'NON_COMPLIANT'];

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
    .toISOString();
}

function makeRecord(id) {
  const status = STATUSES[id % STATUSES.length];
  const category = CATEGORIES[id % CATEGORIES.length];
  const riskScore = Math.floor(Math.random() * 100);
  const createdAt = randomDate(new Date('2024-11-01'), new Date('2025-04-01'));
  const dueDate = randomDate(new Date('2025-04-15'), new Date('2025-08-30'));

  const titles = [
    'Consent Policy Review',
    'Data Breach Response Plan',
    'Third Party Data Sharing Agreement',
    'User Data Retention Audit',
    'Cookie Consent Implementation',
    'Data Processing Impact Assessment',
    'Employee Data Handling Policy',
    'Cloud Storage Compliance Check',
    'Marketing Data Usage Review',
    'API Data Access Controls',
    'DPDP Act Gap Analysis',
    'Data Minimisation Policy',
    'Cross-Border Data Transfer Audit',
    'Grievance Redressal Mechanism',
    'Data Fiduciary Registration',
    'Significant Data Fiduciary Obligations',
    'Child Data Protection Policy',
    'Consent Manager Integration',
    'Data Principal Rights Implementation',
    'Security Safeguards Assessment',
    'Annual Compliance Report',
    'Vendor Due Diligence Review',
    'Data Localisation Compliance',
    'Breach Notification Procedure',
    'Data Protection Officer Appointment',
    'Privacy Notice Update',
    'Automated Decision Making Audit',
    'Data Erasure Request Process',
    'Nomination Rights Policy',
    'Periodic Compliance Training',
  ];

  return {
    id,
    title: titles[(id - 1) % titles.length],
    description: `This compliance record tracks obligations under the Digital Personal Data Protection Act 2023 related to ${category.toLowerCase()}. Current review cycle initiated by the Data Protection Officer.`,
    status,
    category,
    riskScore,
    dueDate: dueDate.slice(0, 10),
    createdAt,
    updatedAt: createdAt,
    assignedTo: ['Priya Sharma', 'Rahul Mehta', 'Anjali Singh', 'Vikram Patel'][id % 4],
  };
}

// Seed 30 records
let _records = Array.from({ length: 30 }, (_, i) => makeRecord(i + 1));
let _nextId = 31;

// ─── CRUD ────────────────────────────────────────────────────────────────────

export function getAllRecords({ page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc', q = '', status = '', from = '', to = '' } = {}) {
  let data = [..._records];

  if (q) {
    const lower = q.toLowerCase();
    data = data.filter(r =>
      r.title.toLowerCase().includes(lower) ||
      r.description.toLowerCase().includes(lower) ||
      r.category.toLowerCase().includes(lower)
    );
  }

  if (status) data = data.filter(r => r.status === status);
  if (from) data = data.filter(r => new Date(r.createdAt) >= new Date(from));
  if (to) data = data.filter(r => new Date(r.createdAt) <= new Date(to));

  data.sort((a, b) => {
    let av = a[sortBy], bv = b[sortBy];
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const totalElements = data.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / size));
  const content = data.slice(page * size, page * size + size);

  return { content, totalElements, totalPages, number: page, size, first: page === 0, last: page >= totalPages - 1 };
}

export function getRecordById(id) {
  return _records.find(r => r.id === Number(id)) || null;
}

export function createRecord(data) {
  const now = new Date().toISOString();
  const record = { ...data, id: _nextId++, createdAt: now, updatedAt: now, riskScore: Number(data.riskScore) || 0 };
  _records.unshift(record);
  return record;
}

export function updateRecord(id, data) {
  const idx = _records.findIndex(r => r.id === Number(id));
  if (idx === -1) return null;
  const updated = { ..._records[idx], ...data, id: Number(id), updatedAt: new Date().toISOString(), riskScore: Number(data.riskScore) || 0 };
  _records[idx] = updated;
  return updated;
}

export function deleteRecord(id) {
  _records = _records.filter(r => r.id !== Number(id));
}

// ─── STATS ───────────────────────────────────────────────────────────────────

export function getStats() {
  const total = _records.length;
  const compliant = _records.filter(r => r.status === 'COMPLIANT').length;
  const nonCompliant = _records.filter(r => r.status === 'NON_COMPLIANT').length;
  const inProgress = _records.filter(r => r.status === 'IN_PROGRESS').length;
  const pending = _records.filter(r => r.status === 'PENDING').length;

  const byCategory = {};
  CATEGORIES.forEach(c => { byCategory[c] = 0; });
  _records.forEach(r => { byCategory[r.category] = (byCategory[r.category] || 0) + 1; });

  const byStatus = { COMPLIANT: compliant, NON_COMPLIANT: nonCompliant, IN_PROGRESS: inProgress, PENDING: pending };

  // Last 6 months timeline
  const byMonth = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    const year = d.getFullYear();
    const month = d.getMonth();
    const count = _records.filter(r => {
      const rd = new Date(r.createdAt);
      return rd.getFullYear() === year && rd.getMonth() === month;
    }).length;
    byMonth.push({ month: label, count });
  }

  return { total, compliant, nonCompliant, inProgress, pending, byCategory, byStatus, byMonth };
}

// ─── CSV ─────────────────────────────────────────────────────────────────────

export function exportCSV() {
  const headers = ['ID', 'Title', 'Status', 'Category', 'Risk Score', 'Due Date', 'Assigned To', 'Created At'];
  const rows = _records.map(r => [
    r.id, `"${r.title}"`, r.status, r.category, r.riskScore, r.dueDate, r.assignedTo, r.createdAt.slice(0, 10)
  ]);
  return [headers, ...rows].map(row => row.join(',')).join('\n');
}