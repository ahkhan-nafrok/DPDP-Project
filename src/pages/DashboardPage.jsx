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
const riskLabel  = (s) => s >= 70 ? 'High' : s >= 40 ? 'Medium' : 'Low';
const riskColour = (s) => s >= 70
  ? 'text-red-600 bg-red-50 border-red-200'
  : s >= 40
  ? 'text-amber-600 bg-amber-50 border-amber-200'
  : 'text-emerald-600 bg-emerald-50 border-emerald-200';

const STATUS_STYLES = {
  COMPLIANT:     'text-emerald-700 bg-emerald-50 border-emerald-200',
  NON_COMPLIANT: 'text-red-700 bg-red-50 border-red-200',
  IN_PROGRESS:   'text-blue-700 bg-blue-50 border-blue-200',
  PENDING:       'text-amber-700 bg-amber-50 border-amber-200',
};

function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
}

function urgencyStyle(days) {
  if (days < 0)  return { badge: 'bg-red-100 text-red-700',     label: 'Overdue',       dot: 'bg-red-500'   };
  if (days <= 7) return { badge: 'bg-amber-100 text-amber-700', label: `${days}d left`, dot: 'bg-amber-500' };
  return              { badge: 'bg-blue-50 text-blue-600',      label: `${days}d left`, dot: 'bg-blue-400'  };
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

// ── Risk ring (decorative SVG for compliance banner) ─────────────────────────
function RiskRing({ rate, size = 88 }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const filled = circ * (rate / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="flex-shrink-0 drop-shadow-lg">
      {/* Track */}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="rgba(255,255,255,0.12)" strokeWidth={8} />
      {/* Fill */}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="rgba(255,255,255,0.90)" strokeWidth={8}
        strokeDasharray={`${filled} ${circ}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        fill="white" fontSize={18} fontWeight={700}>
        {rate}%
      </text>
    </svg>
  );
}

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
      recordService.getAll({ sortBy: 'dueDate', sortDir: 'asc', size: 100 })
        .catch(() => ({ content: [], records: [] })),
    ]).then(([statsData, recordsData]) => {
      setStats(statsData);
      const allRecords = recordsData?.content ?? recordsData?.records ?? [];
      const in30Days = new Date(Date.now() + 30 * 864e5);
      setUpcoming(
        allRecords
          .filter(r => r.dueDate && new Date(r.dueDate) <= in30Days && r.status !== 'COMPLIANT')
          .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
          .slice(0, 5)
      );
    }).finally(() => setLoading(false));
  }, []);

  const greet = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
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

  // Compliance rate determines banner accent
  const bannerAccentColour = complianceRate >= 70
    ? 'rgba(52,211,153,0.85)'
    : complianceRate >= 40
    ? 'rgba(251,191,36,0.85)'
    : 'rgba(248,113,113,0.85)';

  const avgRiskAccent = avgRisk == null ? 'white'
    : avgRisk >= 70 ? '#fca5a5'
    : avgRisk >= 40 ? '#fde68a'
    : '#6ee7b7';

  return (
    <div className="space-y-6">

      {/* ── Welcome bar ───────────────────────────────────────────── */}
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
          className="inline-flex items-center gap-2 px-4 py-2.5 text-white text-sm font-semibold rounded-xl min-h-[44px] transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, #1B4F8A 0%, #2563eb 100%)',
            boxShadow: '0 4px 14px rgba(27,79,138,0.35)',
          }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          + New Record
        </button>
      </div>

      {/* ── 5 KPI cards ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <KpiCard
          title="Total Records"
          value={stats?.total}
          icon="📋"
          accent="blue"
          trendLabel="All compliance items"
        />
        <KpiCard
          title="Compliant"
          value={stats?.compliant}
          icon="✅"
          accent="green"
          trendLabel={`${complianceRate}% compliance rate`}
        />
        <KpiCard
          title="Non-Compliant"
          value={stats?.nonCompliant}
          icon="⚠️"
          accent="red"
          trendLabel="Requires immediate action"
        />
        <KpiCard
          title="Pending Review"
          value={stats?.pending}
          icon="⏳"
          accent="amber"
          trendLabel="Awaiting assessment"
        />
        <KpiCard
          title="In Progress"
          value={stats?.inProgress}
          icon="🔄"
          accent="sky"
          trendLabel="Currently being resolved"
        />
      </div>

      {/* ── Glassmorphic Compliance + Risk banner ─────────────────── */}
      <div
        className="relative rounded-3xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0c2340 0%, #163d6b 45%, #1B4F8A 100%)',
          boxShadow: '0 8px 40px rgba(13,27,46,0.22), 0 2px 8px rgba(13,27,46,0.14)',
        }}
      >
        {/* Mesh blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)', filter: 'blur(32px)' }} />
          <div className="absolute -bottom-8 -right-8 w-40 h-40 rounded-full opacity-20"
            style={{ background: `radial-gradient(circle, ${bannerAccentColour} 0%, transparent 70%)`, filter: 'blur(28px)' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-20 opacity-10"
            style={{ background: 'radial-gradient(ellipse, #60a5fa 0%, transparent 70%)', filter: 'blur(20px)' }} />
        </div>

        {/* Grid lines overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-wrap items-center justify-between gap-6">

            {/* Left — Compliance ring + label */}
            <div className="flex items-center gap-5">
              <RiskRing rate={complianceRate} size={88} />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em]"
                  style={{ color: 'rgba(147,196,255,0.70)' }}>
                  Compliance Rate
                </p>
                <p className="text-[28px] font-bold text-white leading-tight mt-0.5">
                  {stats?.compliant}
                  <span className="text-base font-normal" style={{ color: 'rgba(255,255,255,0.50)' }}>
                    {' '}/ {stats?.total} records
                  </span>
                </p>
                <p className="text-[12px] mt-1" style={{ color: 'rgba(147,196,255,0.60)' }}>
                  {stats?.inProgress || 0} items still in progress
                </p>
              </div>
            </div>

            {/* Centre — Glassmorphic progress track */}
            <div className="flex-1 min-w-[180px] max-w-xs hidden sm:block">
              <div className="flex justify-between text-[11px] mb-2"
                style={{ color: 'rgba(147,196,255,0.55)' }}>
                <span>0%</span>
                <span>{complianceRate}% achieved</span>
                <span>100%</span>
              </div>
              {/* Outer glass track */}
              <div className="w-full h-3 rounded-full overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.10)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)' }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${complianceRate}%`,
                    background: `linear-gradient(90deg, rgba(255,255,255,0.6), ${bannerAccentColour})`,
                    boxShadow: `0 0 10px ${bannerAccentColour}`,
                  }}
                />
              </div>
              {/* Tick marks */}
              <div className="flex justify-between mt-1.5">
                {[0, 25, 50, 75, 100].map(v => (
                  <span key={v} className="text-[9px]" style={{ color: 'rgba(147,196,255,0.35)' }}>{v}</span>
                ))}
              </div>
            </div>

            {/* Right — Glassmorphic avg-risk pill */}
            <div
              className="flex flex-col items-center justify-center rounded-2xl px-6 py-4 text-center flex-shrink-0"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.14)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)',
                minWidth: '120px',
              }}
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] mb-1"
                style={{ color: 'rgba(147,196,255,0.65)' }}>
                Avg Risk
              </p>
              <p className="text-[38px] font-bold leading-none" style={{ color: avgRiskAccent }}>
                {avgRisk ?? '—'}
              </p>
              <p className="text-[11px] mt-1.5 font-semibold"
                style={{ color: avgRiskAccent, opacity: 0.8 }}>
                {avgRisk != null ? `${riskLabel(avgRisk)} risk` : 'No data'}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* ── Charts row ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Bar chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 1px 4px rgba(13,27,46,0.06)' }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-gray-800">Records by Category</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {stats?.total} records across {categoryData.length} categories
              </p>
            </div>
            <button
              onClick={() => navigate('/analytics')}
              className="text-xs text-[#1B4F8A] hover:underline font-medium"
            >
              Full analytics →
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
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9CA3AF' }}
                  angle={-35} textAnchor="end" interval={0} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F3F4F6', radius: 4 }} />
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
        <div className="bg-white rounded-2xl border border-gray-100 p-6"
          style={{ boxShadow: '0 1px 4px rgba(13,27,46,0.06)' }}>
          <h2 className="text-sm font-bold text-gray-800 mb-5">Status Breakdown</h2>
          <div className="space-y-4">
            {[
              { label: 'Compliant',     value: stats?.compliant    || 0, colour: 'bg-emerald-400', text: 'text-emerald-700' },
              { label: 'Non-Compliant', value: stats?.nonCompliant || 0, colour: 'bg-red-400',     text: 'text-red-700'     },
              { label: 'In Progress',   value: stats?.inProgress   || 0, colour: 'bg-blue-400',    text: 'text-blue-700'    },
              { label: 'Pending',       value: stats?.pending      || 0, colour: 'bg-amber-400',   text: 'text-amber-700'   },
            ].map(item => {
              const pct = stats?.total ? Math.round((item.value / stats.total) * 100) : 0;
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

      {/* ── Upcoming Deadlines ───────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6"
        style={{ boxShadow: '0 1px 4px rgba(13,27,46,0.06)' }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-bold text-gray-800">Upcoming Deadlines</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Non-compliant records due within the next 30 days
            </p>
          </div>
          <button onClick={() => navigate('/records')}
            className="text-xs text-[#1B4F8A] hover:underline font-medium">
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
                  <div className="flex-shrink-0 flex flex-col items-center gap-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${urgency.dot}`} />
                  </div>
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
                  <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border hidden sm:block ${
                    STATUS_STYLES[record.status] || 'text-gray-600 bg-gray-50 border-gray-200'
                  }`}>
                    {record.status?.replace(/_/g, ' ')}
                  </span>
                  {record.riskScore != null && (
                    <span className={`flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${riskColour(record.riskScore)}`}>
                      {record.riskScore}
                    </span>
                  )}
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