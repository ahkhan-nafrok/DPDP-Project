// src/pages/AnalyticsPage.jsx
import { useEffect, useState } from 'react';
import {
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { recordService } from '../services/recordService';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorBoundary from '../components/ErrorBoundary';

// ── Colour palette ────────────────────────────────────────────────────────────
const PRIMARY = '#1B4F8A';

const STATUS_COLOURS = {
  COMPLIANT:     '#22c55e',
  NON_COMPLIANT: '#ef4444',
  IN_PROGRESS:   '#3b82f6',
  PENDING:       '#f59e0b',
};

const CATEGORY_COLOURS = [
  '#1B4F8A', '#2563eb', '#3b82f6', '#60a5fa',
  '#93c5fd', '#1e40af', '#1d4ed8', '#0ea5e9',
];

const riskColour = (score) =>
  score >= 70 ? '#ef4444' : score >= 40 ? '#f59e0b' : '#22c55e';

// ── Custom tooltip ────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 min-w-[150px]">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center justify-between gap-6 py-0.5">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: p.color || PRIMARY }} />
            {p.name}
          </span>
          <span className="text-xs font-bold text-gray-800">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ── Pie slice label ───────────────────────────────────────────────────────────
const PieSliceLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.06) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.58;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      fontSize={11} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ── Chart card wrapper ────────────────────────────────────────────────────────
function ChartCard({ title, subtitle, badge, children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 ${className}`}
      style={{ boxShadow: '0 1px 4px rgba(13,27,46,0.06)' }}>
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-sm font-bold text-gray-800">{title}</h2>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {badge && (
          <span className="flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-[#1B4F8A] border border-blue-100">
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

// ── Glassmorphic InsightCard ──────────────────────────────────────────────────
function InsightCard({ icon, label, value, sub, gradient, glowColour, textAccent = 'white' }) {
  return (
    <div
      className="relative rounded-2xl overflow-hidden group transition-all duration-300 cursor-default"
      style={{
        background: gradient,
        boxShadow: `0 4px 20px ${glowColour}33, 0 1px 4px rgba(0,0,0,0.10)`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px) scale(1.01)';
        e.currentTarget.style.boxShadow = `0 12px 36px ${glowColour}55, 0 4px 12px rgba(0,0,0,0.14)`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = `0 4px 20px ${glowColour}33, 0 1px 4px rgba(0,0,0,0.10)`;
      }}
    >
      {/* Mesh blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-20 group-hover:opacity-30 transition-opacity duration-500"
          style={{ background: `radial-gradient(circle, rgba(255,255,255,0.6) 0%, transparent 70%)`, filter: 'blur(16px)' }} />
        <div className="absolute -bottom-4 -left-4 w-20 h-20 rounded-full opacity-15"
          style={{ background: `radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)`, filter: 'blur(12px)' }} />
      </div>

      {/* Glass shimmer */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%)' }} />

      <div className="relative p-5 sm:p-6">
        {/* Icon pill */}
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl mb-4 flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
          style={{
            background: 'rgba(255,255,255,0.18)',
            border: '1px solid rgba(255,255,255,0.25)',
            backdropFilter: 'blur(8px)',
          }}>
          {icon}
        </div>

        {/* Value */}
        <p className="text-[34px] font-bold leading-none tracking-tight mb-1.5"
          style={{ color: textAccent }}>
          {value}
        </p>

        {/* Label */}
        <p className="text-[13px] font-bold mb-1"
          style={{ color: 'rgba(255,255,255,0.90)' }}>
          {label}
        </p>

        {/* Sub */}
        {sub && (
          <p className="text-[11.5px] leading-relaxed"
            style={{ color: 'rgba(255,255,255,0.60)' }}>
            {sub}
          </p>
        )}

        {/* Bottom glass divider line */}
        <div className="mt-4 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.14)' }}>
          <div className="h-1.5 rounded-full overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.15)' }}>
            <div className="h-full rounded-full transition-all duration-700"
              style={{
                width: typeof value === 'string' && value.includes('%')
                  ? value
                  : '60%',
                background: 'rgba(255,255,255,0.55)',
              }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function NoData({ message = 'No data available for this period.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <span className="text-3xl mb-2 opacity-40">📊</span>
      <p className="text-sm text-gray-400 text-center">{message}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [period,  setPeriod]  = useState('6');

  useEffect(() => {
    setLoading(true);
    setError(null);
    recordService
      .getStats({ months: period })
      .then(setStats)
      .catch(() => setError('Failed to load analytics data.'))
      .finally(() => setLoading(false));
  }, [period]);

  // ── Derived data ──────────────────────────────────────────────────────────
  const categoryData = stats?.byCategory
    ? Object.entries(stats.byCategory)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    : [];

  const timelineData   = stats?.byMonth || [];
  const hasStatusLines = timelineData.some(m => m.compliant !== undefined);

  const pieData = stats?.byStatus
    ? Object.entries(stats.byStatus)
        .filter(([, v]) => v > 0)
        .map(([name, value]) => ({ name, value }))
    : [];

  const avgRiskByCategory = stats?.avgRiskByCategory || [];

  const riskBands = [
    { name: 'Low (0–30)',     count: stats?.riskLow    ?? 0, fill: '#22c55e' },
    { name: 'Medium (31–69)', count: stats?.riskMedium ?? 0, fill: '#f59e0b' },
    { name: 'High (70–100)', count: stats?.riskHigh   ?? 0, fill: '#ef4444' },
  ];

  const complianceRate = stats?.total
    ? Math.round((stats.compliant / stats.total) * 100)
    : 0;

  const avgRisk = stats?.avgRiskScore ?? 0;

  // Risk-aware gradients for InsightCards
  const complianceGradient = complianceRate >= 70
    ? 'linear-gradient(135deg, #059669 0%, #34d399 100%)'
    : complianceRate >= 40
    ? 'linear-gradient(135deg, #d97706 0%, #fbbf24 100%)'
    : 'linear-gradient(135deg, #dc2626 0%, #f87171 100%)';

  const complianceGlow = complianceRate >= 70 ? '#059669'
    : complianceRate >= 40 ? '#d97706' : '#dc2626';

  const riskGradient = avgRisk >= 70
    ? 'linear-gradient(135deg, #b91c1c 0%, #ef4444 100%)'
    : avgRisk >= 40
    ? 'linear-gradient(135deg, #b45309 0%, #f59e0b 100%)'
    : 'linear-gradient(135deg, #047857 0%, #10b981 100%)';

  const riskGlow = avgRisk >= 70 ? '#ef4444' : avgRisk >= 40 ? '#f59e0b' : '#10b981';

  const periodLabel = period === '12' ? '1 yr' : `${period} mo`;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <ErrorBoundary>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">

        {/* ── Page header + period selector ────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1B4F8A]">Analytics</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Compliance health, trends and risk insights
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-gray-400 font-medium">Period:</span>
            <div
              className="flex rounded-xl overflow-hidden"
              style={{
                background: 'rgba(27,79,138,0.06)',
                border: '1px solid rgba(27,79,138,0.14)',
              }}
            >
              {[
                { label: '3 mo', value: '3'  },
                { label: '6 mo', value: '6'  },
                { label: '1 yr', value: '12' },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setPeriod(opt.value)}
                  className="px-4 py-2 text-sm font-semibold transition-all min-h-[44px]"
                  style={
                    period === opt.value
                      ? {
                          background: 'linear-gradient(135deg, #1B4F8A, #2563eb)',
                          color: '#ffffff',
                          boxShadow: '0 2px 8px rgba(27,79,138,0.35)',
                        }
                      : { color: '#7a90b0' }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Loading ──────────────────────────────────────────── */}
        {loading && <LoadingSkeleton rows={8} />}

        {/* ── Error ────────────────────────────────────────────── */}
        {error && !loading && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setPeriod(p => p)}
              className="ml-3 underline hover:no-underline font-medium">
              Retry
            </button>
          </div>
        )}

        {/* ── Content ──────────────────────────────────────────── */}
        {!loading && !error && stats && (
          <>
            {/* ── Row 0: Glassmorphic Insight Cards ───────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

              {/* Compliance rate — risk-aware gradient */}
              <InsightCard
                icon="🛡️"
                label="Compliance Rate"
                value={`${complianceRate}%`}
                sub={`${stats.compliant} of ${stats.total} records compliant`}
                gradient={complianceGradient}
                glowColour={complianceGlow}
              />

              {/* Average risk — risk-aware gradient */}
              <InsightCard
                icon="📊"
                label="Average Risk Score"
                value={stats.avgRiskScore ?? '—'}
                sub={`Across all ${stats.total} records`}
                gradient={riskGradient}
                glowColour={riskGlow}
              />

              {/* High risk items — always red */}
              <InsightCard
                icon="🔴"
                label="High Risk Items"
                value={stats.riskHigh ?? 0}
                sub="Records with risk score ≥ 70"
                gradient="linear-gradient(135deg, #991b1b 0%, #ef4444 100%)"
                glowColour="#ef4444"
              />
            </div>

            {/* ── Row 1: Category BarChart + Compliance Trend ─── */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              <ChartCard
                title="Records by Category"
                subtitle={`${stats.total} records across ${categoryData.length} categories`}
                badge={periodLabel}
              >
                {categoryData.length === 0 ? <NoData /> : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={categoryData} margin={{ top: 4, right: 8, left: -18, bottom: 70 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }}
                        angle={-38} textAnchor="end" interval={0} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} allowDecimals={false}
                        axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6', radius: 4 }} />
                      <Bar dataKey="count" name="Records" radius={[6, 6, 0, 0]} maxBarSize={44}>
                        {categoryData.map((_, i) => (
                          <Cell key={i} fill={CATEGORY_COLOURS[i % CATEGORY_COLOURS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              <ChartCard
                title="Compliance Trend"
                subtitle={`Month-by-month breakdown for the last ${period === '12' ? '12 months' : `${period} months`}`}
              >
                {timelineData.length === 0 ? <NoData /> : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={timelineData} margin={{ top: 4, right: 8, left: -18, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} allowDecimals={false}
                        axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                      <Line type="monotone" dataKey="count" name="Total" stroke={PRIMARY}
                        strokeWidth={2.5} dot={{ fill: PRIMARY, r: 4, strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6, fill: PRIMARY }} />
                      {hasStatusLines && (
                        <>
                          <Line type="monotone" dataKey="compliant" name="Compliant"
                            stroke={STATUS_COLOURS.COMPLIANT} strokeWidth={2} strokeDasharray="6 3"
                            dot={{ fill: STATUS_COLOURS.COMPLIANT, r: 3 }} />
                          <Line type="monotone" dataKey="nonCompliant" name="Non-Compliant"
                            stroke={STATUS_COLOURS.NON_COMPLIANT} strokeWidth={2} strokeDasharray="6 3"
                            dot={{ fill: STATUS_COLOURS.NON_COMPLIANT, r: 3 }} />
                          <Line type="monotone" dataKey="inProgress" name="In Progress"
                            stroke={STATUS_COLOURS.IN_PROGRESS} strokeWidth={1.5} strokeDasharray="4 4"
                            dot={{ fill: STATUS_COLOURS.IN_PROGRESS, r: 2.5 }} />
                        </>
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </div>

            {/* ── Row 2: Status PieChart + Risk Distribution ───── */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              <ChartCard
                title="Status Distribution"
                subtitle="All records broken down by current compliance status"
              >
                {pieData.length === 0 ? <NoData /> : (
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name"
                          cx="50%" cy="50%" outerRadius={100} innerRadius={52}
                          labelLine={false} label={<PieSliceLabel />}>
                          {pieData.map(entry => (
                            <Cell key={entry.name}
                              fill={STATUS_COLOURS[entry.name] || '#94a3b8'}
                              stroke="white" strokeWidth={2} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="flex flex-col gap-3 min-w-[170px]">
                      {pieData.map(entry => {
                        const pct = Math.round((entry.value / stats.total) * 100);
                        return (
                          <div key={entry.name} className="flex items-center gap-2.5">
                            <span className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: STATUS_COLOURS[entry.name] || '#94a3b8' }} />
                            <span className="text-xs text-gray-500 flex-1 leading-tight">
                              {entry.name.replace(/_/g, ' ')}
                            </span>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <span className="text-xs font-bold text-gray-800">{entry.value}</span>
                              <span className="text-xs text-gray-300">|</span>
                              <span className="text-xs text-gray-400">{pct}%</span>
                            </div>
                          </div>
                        );
                      })}
                      <div className="mt-2 pt-3 border-t border-gray-100">
                        <div className="flex justify-between mb-1">
                          <span className="text-xs text-gray-400">Compliance</span>
                          <span className="text-xs font-bold text-emerald-600">{complianceRate}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                            style={{ width: `${complianceRate}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </ChartCard>

              <ChartCard
                title="Risk Score Distribution"
                subtitle="Records grouped into Low, Medium, and High risk bands"
              >
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={riskBands} margin={{ top: 4, right: 8, left: -18, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }}
                      tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} allowDecimals={false}
                      axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6', radius: 4 }} />
                    <Bar dataKey="count" name="Records" radius={[6, 6, 0, 0]} maxBarSize={70}>
                      {riskBands.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>

                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                  {riskBands.map(b => (
                    <div key={b.name}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                      style={{
                        backgroundColor: `${b.fill}18`,
                        borderColor:     `${b.fill}40`,
                        color:           b.fill,
                      }}>
                      <span className="font-bold">{b.count}</span>
                      <span className="opacity-70">{b.name}</span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>

            {/* ── Row 3: Avg Risk by Category ──────────────────── */}
            <ChartCard
              title="Average Risk Score by Category"
              subtitle="Which compliance categories carry the highest average risk — sorted high to low"
              badge="Risk Analysis"
            >
              {avgRiskByCategory.length === 0 ? <NoData /> : (
                <>
                  <ResponsiveContainer
                    width="100%"
                    height={Math.max(avgRiskByCategory.length * 52 + 20, 200)}
                  >
                    <BarChart layout="vertical" data={avgRiskByCategory}
                      margin={{ top: 4, right: 64, left: 8, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]}
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false} axisLine={false} tickCount={6} />
                      <YAxis type="category" dataKey="name" width={160}
                        tick={{ fontSize: 11, fill: '#6b7280' }}
                        tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6' }} />
                      <ReferenceLine x={70} stroke="#ef4444" strokeDasharray="4 2" strokeWidth={1.5}
                        label={{ value: '70', position: 'top', fill: '#ef4444', fontSize: 9 }} />
                      <ReferenceLine x={30} stroke="#22c55e" strokeDasharray="4 2" strokeWidth={1.5}
                        label={{ value: '30', position: 'top', fill: '#22c55e', fontSize: 9 }} />
                      <Bar dataKey="avgRisk" name="Avg Risk Score" radius={[0, 6, 6, 0]} maxBarSize={30}
                        label={{ position: 'right', fontSize: 11, fill: '#374151', fontWeight: 600 }}>
                        {avgRiskByCategory.map(entry => (
                          <Cell key={entry.name} fill={riskColour(entry.avgRisk)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                  <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-gray-100">
                    {[
                      { label: 'Low risk (0–30)',     colour: '#22c55e' },
                      { label: 'Medium risk (31–69)', colour: '#f59e0b' },
                      { label: 'High risk (70–100)',  colour: '#ef4444' },
                    ].map(({ label, colour }) => (
                      <div key={label} className="flex items-center gap-1.5 text-xs text-gray-500">
                        <span className="w-3 h-3 rounded-sm flex-shrink-0"
                          style={{ backgroundColor: colour }} />
                        {label}
                      </div>
                    ))}
                    <span className="text-xs text-gray-300 ml-auto italic hidden sm:block">
                      Dashed lines mark risk thresholds at 30 and 70
                    </span>
                  </div>
                </>
              )}
            </ChartCard>
          </>
        )}

        {/* ── Footer note ──────────────────────────────────────── */}
        {!loading && !error && (
          <p className="text-xs text-gray-400 text-right">
            Showing data for the last{' '}
            {period === '12' ? '12 months (1 year)' : `${period} months`} ·
            Refreshed at{' '}
            {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}

      </div>
    </ErrorBoundary>
  );
}