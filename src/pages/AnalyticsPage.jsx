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

// ── Colour palette ───────────────────────────────────────────────────────────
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

// ── Shared custom tooltip ────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 min-w-[150px]">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center justify-between gap-6 py-0.5">
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: p.color || PRIMARY }}
            />
            {p.name}
          </span>
          <span className="text-xs font-bold text-gray-800">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ── Pie label rendered inside each slice ─────────────────────────────────────
const PieSliceLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.06) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.58;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x} y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={11}
      fontWeight={700}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ── Chart card wrapper ────────────────────────────────────────────────────────
function ChartCard({ title, subtitle, badge, children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 ${className}`}>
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

// ── Insight metric card (top row) ─────────────────────────────────────────────
function InsightCard({ icon, label, value, sub, accentClass }) {
  return (
    <div className={`rounded-2xl border p-4 sm:p-5 flex items-center gap-4 ${accentClass}`}>
      <span className="text-3xl leading-none">{icon}</span>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-gray-900 leading-none mb-1">{value}</p>
        <p className="text-xs font-semibold text-gray-700">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5 truncate">{sub}</p>}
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

  // ── Derived chart data ────────────────────────────────────────────────────
  const categoryData = stats?.byCategory
    ? Object.entries(stats.byCategory)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    : [];

  const timelineData      = stats?.byMonth || [];
  const hasStatusLines    = timelineData.some(m => m.compliant !== undefined);

  const pieData = stats?.byStatus
    ? Object.entries(stats.byStatus)
        .filter(([, v]) => v > 0)
        .map(([name, value]) => ({ name, value }))
    : [];

  const avgRiskByCategory = stats?.avgRiskByCategory || [];

  const riskBands = [
    { name: 'Low (0–30)',      count: stats?.riskLow    ?? 0, fill: '#22c55e' },
    { name: 'Medium (31–69)', count: stats?.riskMedium ?? 0, fill: '#f59e0b' },
    { name: 'High (70–100)',  count: stats?.riskHigh   ?? 0, fill: '#ef4444' },
  ];

  const complianceRate = stats?.total
    ? Math.round((stats.compliant / stats.total) * 100)
    : 0;

  const periodLabel = period === '12' ? '1 yr' : `${period} mo`;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <ErrorBoundary>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">

        {/* ── Page header + period selector ────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1B4F8A]">Analytics</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Compliance health, trends and risk insights
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-gray-400 font-medium">Period:</span>
            <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-gray-50">
              {[
                { label: '3 mo',  value: '3'  },
                { label: '6 mo',  value: '6'  },
                { label: '1 yr',  value: '12' },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setPeriod(opt.value)}
                  className={`px-4 py-2 text-sm font-semibold transition-all min-h-[44px] ${
                    period === opt.value
                      ? 'bg-[#1B4F8A] text-white shadow-sm'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Loading ──────────────────────────────────────────────── */}
        {loading && <LoadingSkeleton rows={8} />}

        {/* ── Error ────────────────────────────────────────────────── */}
        {error && !loading && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => setPeriod(p => p)}
              className="ml-3 underline hover:no-underline font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {/* ── Content ──────────────────────────────────────────────── */}
        {!loading && !error && stats && (
          <>
            {/* ── Row 0: Insight metric cards ─────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InsightCard
                icon="🛡️"
                label="Compliance Rate"
                value={`${complianceRate}%`}
                sub={`${stats.compliant} of ${stats.total} records compliant`}
                accentClass="border-emerald-100 bg-emerald-50"
              />
              <InsightCard
                icon="📊"
                label="Average Risk Score"
                value={stats.avgRiskScore ?? '—'}
                sub={`Across all ${stats.total} records`}
                accentClass={
                  (stats.avgRiskScore ?? 0) >= 70
                    ? 'border-red-100 bg-red-50'
                    : (stats.avgRiskScore ?? 0) >= 40
                    ? 'border-amber-100 bg-amber-50'
                    : 'border-emerald-100 bg-emerald-50'
                }
              />
              <InsightCard
                icon="🔴"
                label="High Risk Items"
                value={stats.riskHigh ?? 0}
                sub="Records with risk score ≥ 70"
                accentClass="border-red-100 bg-red-50"
              />
            </div>

            {/* ── Row 1: Category BarChart + Compliance Trend LineChart ─ */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {/* Chart 1 — Records by Category */}
              <ChartCard
                title="Records by Category"
                subtitle={`${stats.total} records across ${categoryData.length} categories`}
                badge={periodLabel}
              >
                {categoryData.length === 0 ? (
                  <NoData />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={categoryData}
                      margin={{ top: 4, right: 8, left: -18, bottom: 70 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10, fill: '#9ca3af' }}
                        angle={-38}
                        textAnchor="end"
                        interval={0}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                      />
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

              {/* Chart 2 — Compliance Trend (multi-line LineChart) */}
              <ChartCard
                title="Compliance Trend"
                subtitle={`Month-by-month breakdown for the last ${period === '12' ? '12 months' : `${period} months`}`}
              >
                {timelineData.length === 0 ? (
                  <NoData />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart
                      data={timelineData}
                      margin={{ top: 4, right: 8, left: -18, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />

                      {/* Total records line */}
                      <Line
                        type="monotone"
                        dataKey="count"
                        name="Total"
                        stroke={PRIMARY}
                        strokeWidth={2.5}
                        dot={{ fill: PRIMARY, r: 4, strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6, fill: PRIMARY }}
                      />

                      {/* Per-status lines (only if data has them) */}
                      {hasStatusLines && (
                        <>
                          <Line
                            type="monotone"
                            dataKey="compliant"
                            name="Compliant"
                            stroke={STATUS_COLOURS.COMPLIANT}
                            strokeWidth={2}
                            strokeDasharray="6 3"
                            dot={{ fill: STATUS_COLOURS.COMPLIANT, r: 3 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="nonCompliant"
                            name="Non-Compliant"
                            stroke={STATUS_COLOURS.NON_COMPLIANT}
                            strokeWidth={2}
                            strokeDasharray="6 3"
                            dot={{ fill: STATUS_COLOURS.NON_COMPLIANT, r: 3 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="inProgress"
                            name="In Progress"
                            stroke={STATUS_COLOURS.IN_PROGRESS}
                            strokeWidth={1.5}
                            strokeDasharray="4 4"
                            dot={{ fill: STATUS_COLOURS.IN_PROGRESS, r: 2.5 }}
                          />
                        </>
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </div>

            {/* ── Row 2: Status PieChart + Risk Distribution BarChart ── */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {/* Chart 3 — Status Distribution PieChart (donut) */}
              <ChartCard
                title="Status Distribution"
                subtitle="All records broken down by current compliance status"
              >
                {pieData.length === 0 ? (
                  <NoData />
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          innerRadius={52}
                          labelLine={false}
                          label={<PieSliceLabel />}
                        >
                          {pieData.map(entry => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLOURS[entry.name] || '#94a3b8'}
                              stroke="white"
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>

                    {/* Custom legend with counts + percentages */}
                    <div className="flex flex-col gap-3 min-w-[170px]">
                      {pieData.map(entry => {
                        const pct = Math.round((entry.value / stats.total) * 100);
                        return (
                          <div key={entry.name} className="flex items-center gap-2.5">
                            <span
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: STATUS_COLOURS[entry.name] || '#94a3b8' }}
                            />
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

                      {/* Mini compliance progress */}
                      <div className="mt-2 pt-3 border-t border-gray-100">
                        <div className="flex justify-between mb-1">
                          <span className="text-xs text-gray-400">Compliance</span>
                          <span className="text-xs font-bold text-emerald-600">{complianceRate}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                            style={{ width: `${complianceRate}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </ChartCard>

              {/* Chart 4 — Risk Score Distribution */}
              <ChartCard
                title="Risk Score Distribution"
                subtitle="Records grouped into Low, Medium, and High risk bands"
              >
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart
                    data={riskBands}
                    margin={{ top: 4, right: 8, left: -18, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#9ca3af' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#9ca3af' }}
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6', radius: 4 }} />
                    <Bar dataKey="count" name="Records" radius={[6, 6, 0, 0]} maxBarSize={70}>
                      {riskBands.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>

                {/* Band summary pills */}
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                  {riskBands.map(b => (
                    <div
                      key={b.name}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                      style={{
                        backgroundColor: `${b.fill}18`,
                        borderColor:     `${b.fill}40`,
                        color:           b.fill,
                      }}
                    >
                      <span className="font-bold">{b.count}</span>
                      <span className="opacity-70">{b.name}</span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>

            {/* ── Row 3: Avg Risk by Category (full-width horizontal bar) ── */}
            <ChartCard
              title="Average Risk Score by Category"
              subtitle="Which compliance categories carry the highest average risk — sorted high to low"
              badge="Risk Analysis"
            >
              {avgRiskByCategory.length === 0 ? (
                <NoData />
              ) : (
                <>
                  <ResponsiveContainer
                    width="100%"
                    height={Math.max(avgRiskByCategory.length * 52 + 20, 200)}
                  >
                    <BarChart
                      layout="vertical"
                      data={avgRiskByCategory}
                      margin={{ top: 4, right: 64, left: 8, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fontSize: 11, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                        tickCount={6}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={160}
                        tick={{ fontSize: 11, fill: '#6b7280' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6' }} />

                      {/* Risk threshold reference lines */}
                      <ReferenceLine
                        x={70}
                        stroke="#ef4444"
                        strokeDasharray="4 2"
                        strokeWidth={1.5}
                        label={{ value: '70', position: 'top', fill: '#ef4444', fontSize: 9 }}
                      />
                      <ReferenceLine
                        x={30}
                        stroke="#22c55e"
                        strokeDasharray="4 2"
                        strokeWidth={1.5}
                        label={{ value: '30', position: 'top', fill: '#22c55e', fontSize: 9 }}
                      />

                      <Bar
                        dataKey="avgRisk"
                        name="Avg Risk Score"
                        radius={[0, 6, 6, 0]}
                        maxBarSize={30}
                        label={{
                          position: 'right',
                          fontSize: 11,
                          fill: '#374151',
                          fontWeight: 600,
                        }}
                      >
                        {avgRiskByCategory.map(entry => (
                          <Cell key={entry.name} fill={riskColour(entry.avgRisk)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                  {/* Legend + note */}
                  <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-gray-100">
                    {[
                      { label: 'Low risk (0–30)',     colour: '#22c55e' },
                      { label: 'Medium risk (31–69)', colour: '#f59e0b' },
                      { label: 'High risk (70–100)',  colour: '#ef4444' },
                    ].map(({ label, colour }) => (
                      <div key={label} className="flex items-center gap-1.5 text-xs text-gray-500">
                        <span
                          className="w-3 h-3 rounded-sm flex-shrink-0"
                          style={{ backgroundColor: colour }}
                        />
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

        {/* ── Footer note ───────────────────────────────────────────── */}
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