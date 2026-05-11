// src/pages/DashboardPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import recordService from '../services/recordService';
import KpiCard from '../components/KpiCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';

const BAR_COLOURS = ['#1B4F8A', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];

// ── Helpers ──────────────────────────────────────────────────────────────────
const riskLabel  = (s) => s >= 70 ? 'High'   : s >= 40 ? 'Medium'  : 'Low';
const riskColour = (s) => s >= 70 ? 'text-red-600 bg-red-50 border-red-200'
                        : s >= 40 ? 'text-amber-600 bg-amber-50 border-amber-200'
                        :           'text-emerald-600 bg-emerald-50 border-emerald-200';

const STATUS_STYLES = {
  COMPLIANT:     'text-emerald-700 bg-emerald-50 border-emerald-200',
  NON_COMPLIANT: 'text-red-700 bg-red-50 border-red-200',
  IN_PROGRESS:   'text-blue-700 bg-blue-50 border-blue-200',
  PENDING:       'text-amber-700 bg-amber-50 border-amber-200',
};

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function urgencyStyle(days) {
  if (days < 0)  return { badge: 'bg-red-100 text-red-700',    label: 'Overdue',           dot: 'bg-red-500'    };
  if (days <= 7) return { badge: 'bg-amber-100 text-amber-700', label: `${days}d left`,    dot: 'bg-amber-500'  };
  return              { badge: 'bg-blue-50 text-blue-600',     label: `${days}d left`,     dot: 'bg-blue-400'   };
}

// ── Custom bar tooltip ────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs font-semibold text-gray-500 mb-1">{label}</p>
      <p className="text-lg font-bold text-[#1B4F8A]">
        {payload[0].value}{' '}
        <span className="text-xs font-normal text-gray-400">records</span>
      </p>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats,    setStats]    = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      recordService.getStats(),
      // Fetch records sorted by dueDate to build upcoming deadlines list
      recordService.getAll({ sortBy: 'dueDate', sortDir: 'asc', size: 100 })
        .catch(() => ({ content: [], records: [] })),
    ]).then(([statsData, recordsData]) => {
      setStats(statsData);

      // Support both { content: [] } (Spring Page) and { records: [] } (mock)
      const allRecords = recordsData?.content ?? recordsData?.records ?? [];
      const now = new Date();
      const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      const upcomingList = allRecords
        .filter(r => {
          if (!r.dueDate) return false;
          const d = new Date(r.dueDate);
          // Show overdue + within 30 days, exclude fully compliant
          return d <= in30Days && r.status !== 'COMPLIANT';
        })
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);

      setUpcoming(upcomingList);
    }).finally(() => setLoading(false));
  }, []);

  const greet = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <>
        <LoadingSkeleton type="cards" />
        <div className="p-6">
          <div className="h-64 bg-gray-100 rounded-2xl animate-pulse" />
        </div>
      </>
    );
  }

  const categoryData = stats?.byCategory
    ? Object.entries(stats.byCategory)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    : [];

  const complianceRate = stats?.total
    ? Math.round((stats.compliant / stats.total) * 100)
    : 0;

  const avgRisk = stats?.avgRiskScore ?? null;

  return (
    <div className="space-y-6">

      {/* ── Welcome bar ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {greet()}, {user?.name?.split(' ')[0] || 'User'} 👋
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            })}
          </p>
        </div>
        <button
          onClick={() => navigate('/records/new')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1B4F8A] text-white text-sm font-semibold rounded-xl hover:bg-[#163d6b] transition-colors min-h-[44px]"
        >
          + New Record
        </button>
      </div>

      {/* ── 5 KPI cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <KpiCard
          title="Total Records"
          value={stats?.total}
          icon="📋"
          bgClass="bg-blue-50"
          colorClass="text-[#1B4F8A]"
          trendLabel="All compliance items"
        />
        <KpiCard
          title="Compliant"
          value={stats?.compliant}
          icon="✅"
          bgClass="bg-emerald-50"
          colorClass="text-emerald-600"
          trendLabel={`${complianceRate}% compliance rate`}
        />
        <KpiCard
          title="Non-Compliant"
          value={stats?.nonCompliant}
          icon="⚠️"
          bgClass="bg-red-50"
          colorClass="text-red-600"
          trendLabel="Requires immediate action"
        />
        <KpiCard
          title="Pending Review"
          value={stats?.pending}
          icon="⏳"
          bgClass="bg-amber-50"
          colorClass="text-amber-600"
          trendLabel="Awaiting assessment"
        />
        <KpiCard
          title="In Progress"
          value={stats?.inProgress}
          icon="🔄"
          bgClass="bg-sky-50"
          colorClass="text-sky-600"
          trendLabel="Currently being resolved"
        />
      </div>

      {/* ── Compliance + Risk banner ─────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#1B4F8A] to-[#1e6ab5] rounded-2xl p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-6">

          {/* Left — compliance rate */}
          <div>
            <p className="text-blue-200 text-sm font-medium">Overall Compliance Rate</p>
            <p className="text-4xl font-bold mt-1">
              {complianceRate}<span className="text-xl text-blue-200">%</span>
            </p>
            <p className="text-blue-200 text-sm mt-1">
              {stats?.inProgress || 0} items in progress
            </p>
          </div>

          {/* Centre — progress bar */}
          <div className="flex-1 min-w-[140px] max-w-xs">
            <div className="flex justify-between text-xs text-blue-200 mb-2">
              <span>0%</span>
              <span>{stats?.compliant} of {stats?.total} compliant</span>
              <span>100%</span>
            </div>
            <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: `${complianceRate}%` }}
              />
            </div>
          </div>

          {/* Right — avg risk score */}
          <div className="text-right">
            <p className="text-blue-200 text-sm font-medium">Avg Risk Score</p>
            <p className={`text-4xl font-bold mt-1 ${
              avgRisk == null       ? 'text-white'
              : avgRisk >= 70      ? 'text-red-300'
              : avgRisk >= 40      ? 'text-amber-300'
              :                      'text-emerald-300'
            }`}>
              {avgRisk ?? '—'}
            </p>
            <p className="text-blue-200 text-sm mt-1">
              {avgRisk != null ? `${riskLabel(avgRisk)} overall risk` : 'No data yet'}
            </p>
          </div>

        </div>
      </div>

      {/* ── Charts row ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Bar chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-gray-800">Records by Category</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {stats?.total} total records across {categoryData.length} categories
              </p>
            </div>
            <button
              onClick={() => navigate('/analytics')}
              className="text-xs text-[#1B4F8A] hover:underline font-medium"
            >
              View full analytics →
            </button>
          </div>
          {categoryData.length === 0 ? (
            <p className="text-gray-300 text-sm text-center py-12">
              No data yet. Create records to see the chart.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={categoryData}
                margin={{ top: 5, right: 5, left: -20, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#9CA3AF' }}
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#9CA3AF' }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: '#F3F4F6', radius: 4 }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={BAR_COLOURS[i % BAR_COLOURS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-sm font-bold text-gray-800 mb-5">Status Breakdown</h2>
          <div className="space-y-4">
            {[
              { label: 'Compliant',     value: stats?.compliant    || 0, colour: 'bg-emerald-400', text: 'text-emerald-700' },
              { label: 'Non-Compliant', value: stats?.nonCompliant || 0, colour: 'bg-red-400',     text: 'text-red-700'     },
              { label: 'In Progress',   value: stats?.inProgress   || 0, colour: 'bg-blue-400',    text: 'text-blue-700'    },
              { label: 'Pending',       value: stats?.pending      || 0, colour: 'bg-amber-400',   text: 'text-amber-700'   },
            ].map(item => {
              const pct = stats?.total
                ? Math.round((item.value / stats.total) * 100)
                : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-gray-600">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${item.text}`}>{item.value}</span>
                      <span className="text-xs text-gray-300">{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.colour} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <button
              onClick={() => navigate('/records')}
              className="w-full py-2.5 border border-[#1B4F8A] text-[#1B4F8A] text-sm font-semibold rounded-xl hover:bg-blue-50 transition-colors min-h-[44px]"
            >
              View All Records →
            </button>
          </div>
        </div>
      </div>

      {/* ── Upcoming Deadlines ───────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-bold text-gray-800">Upcoming Deadlines</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Non-compliant records due within the next 30 days
            </p>
          </div>
          <button
            onClick={() => navigate('/records')}
            className="text-xs text-[#1B4F8A] hover:underline font-medium"
          >
            View all →
          </button>
        </div>

        {upcoming.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <span className="text-3xl mb-2">🎉</span>
            <p className="text-sm font-semibold text-gray-700">No upcoming deadlines</p>
            <p className="text-xs text-gray-400 mt-1">
              All non-compliant records are either on track or have no due date set.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((record) => {
              const days    = daysUntil(record.dueDate);
              const urgency = urgencyStyle(days);
              return (
                <div
                  key={record.id}
                  onClick={() => navigate(`/records/${record.id}`)}
                  className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 cursor-pointer transition-all group"
                >
                  {/* Urgency dot */}
                  <div className="flex-shrink-0 flex flex-col items-center gap-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${urgency.dot}`} />
                  </div>

                  {/* Title + meta */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-[#1B4F8A] transition-colors">
                      {record.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-gray-400">{record.category}</span>
                      <span className="text-gray-200">·</span>
                      <span className="text-xs text-gray-400">
                        Due {new Date(record.dueDate).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Status badge */}
                  <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border hidden sm:block ${
                    STATUS_STYLES[record.status] || 'text-gray-600 bg-gray-50 border-gray-200'
                  }`}>
                    {record.status?.replace(/_/g, ' ')}
                  </span>

                  {/* Risk score */}
                  {record.riskScore != null && (
                    <span className={`flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${riskColour(record.riskScore)}`}>
                      {record.riskScore}
                    </span>
                  )}

                  {/* Days left badge */}
                  <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${urgency.badge}`}>
                    {urgency.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}