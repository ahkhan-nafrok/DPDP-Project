// src/pages/AnalyticsPage.jsx
import { useEffect, useState } from 'react';
import {
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { recordService } from '../services/recordService';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorBoundary from '../components/ErrorBoundary';
import Layout from '../components/Layout';

// ─── Colour palette ────────────────────────────────────────────────────────
const PRIMARY = '#1B4F8A';

const PIE_COLOURS = {
  COMPLIANT:     '#22c55e',
  NON_COMPLIANT: '#ef4444',
  IN_PROGRESS:   '#3b82f6',
  PENDING:       '#f59e0b',
};

const BAR_COLOURS = [
  '#1B4F8A', '#2563eb', '#3b82f6', '#60a5fa',
  '#93c5fd', '#bfdbfe', '#1e40af', '#1d4ed8',
];

// ─── Custom Tooltip ─────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-4 py-3">
      <p className="text-xs font-semibold text-gray-500 uppercase mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: p.color || PRIMARY }}>
          {p.name}: <span className="text-gray-800">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

// ─── Custom Pie Label ────────────────────────────────────────────────────────
const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
  if (percent < 0.05) return null; // skip tiny slices
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ─── Chart Card wrapper ───────────────────────────────────────────────────
function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-gray-800">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// ─── Summary stat pill ───────────────────────────────────────────────────
function StatPill({ label, value, colour }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${colour}`}>
      <span>{value}</span>
      <span className="opacity-70">{label}</span>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [period, setPeriod]   = useState('6');

  useEffect(() => {
    setLoading(true);
    setError(null);

    recordService
      .getStats({ months: period })
      .then(data => setStats(data))
      .catch(() => setError('Failed to load analytics data.'))
      .finally(() => setLoading(false));
  }, [period]);

  // ── Derived chart data ────────────────────────────────────────────────
  const categoryData = stats?.byCategory
    ? Object.entries(stats.byCategory)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    : [];

  const timelineData = stats?.byMonth || [];

  const pieData = stats?.byStatus
    ? Object.entries(stats.byStatus)
        .filter(([, v]) => v > 0)
        .map(([name, value]) => ({ name, value }))
    : [];

  const totalRecords = stats?.total ?? 0;

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <Layout>
      <ErrorBoundary>
        <div className="p-4 sm:p-6 max-w-7xl mx-auto">

          {/* ── Page header ─────────────────────────────────── */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-primary">Analytics</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Compliance trends and distribution insights
              </p>
            </div>

            {/* Period selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Period:</span>
              <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                {[
                  { label: '3 mo', value: '3' },
                  { label: '6 mo', value: '6' },
                  { label: '1 yr', value: '12' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setPeriod(opt.value)}
                    className={`px-4 py-2 text-sm font-medium transition min-h-[44px] ${
                      period === opt.value
                        ? 'bg-primary text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Summary pills ────────────────────────────────── */}
          {!loading && stats && (
            <div className="flex flex-wrap gap-2 mb-6">
              <StatPill label="Total"         value={stats.total}        colour="bg-blue-50 text-blue-700" />
              <StatPill label="Compliant"     value={stats.compliant}    colour="bg-green-50 text-green-700" />
              <StatPill label="Non-Compliant" value={stats.nonCompliant} colour="bg-red-50 text-red-700" />
              <StatPill label="Pending"       value={stats.pending}      colour="bg-yellow-50 text-yellow-700" />
              <StatPill label="In Progress"   value={stats.inProgress}   colour="bg-blue-50 text-indigo-700" />
            </div>
          )}

          {/* ── Loading / Error states ───────────────────────── */}
          {loading && <LoadingSkeleton rows={8} />}

          {error && !loading && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {error}
              <button
                onClick={() => setPeriod(p => p)}
                className="ml-3 underline hover:no-underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* ── Charts grid ─────────────────────────────────── */}
          {!loading && !error && stats && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {/* 1 ── BarChart: Records by Category */}
              <ChartCard
                title="Records by Category"
                subtitle={`${totalRecords} total records across ${categoryData.length} categories`}
              >
                {categoryData.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-10">No category data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={categoryData}
                      margin={{ top: 5, right: 10, left: -10, bottom: 70 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: '#6b7280' }}
                        angle={-35}
                        textAnchor="end"
                        interval={0}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#6b7280' }}
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Records">
                        {categoryData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={BAR_COLOURS[index % BAR_COLOURS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              {/* 2 ── LineChart: Records over time */}
              <ChartCard
                title="Records Over Time"
                subtitle={`Trend for the last ${period} months`}
              >
                {timelineData.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-10">No timeline data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart
                      data={timelineData}
                      margin={{ top: 5, right: 10, left: -10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 11, fill: '#6b7280' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#6b7280' }}
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="count"
                        name="New Records"
                        stroke={PRIMARY}
                        strokeWidth={2.5}
                        dot={{ fill: PRIMARY, r: 4, strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6, fill: PRIMARY }}
                      />
                      {timelineData[0]?.compliant !== undefined && (
                        <Line
                          type="monotone"
                          dataKey="compliant"
                          name="Compliant"
                          stroke="#22c55e"
                          strokeWidth={2}
                          strokeDasharray="5 3"
                          dot={{ fill: '#22c55e', r: 3 }}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              {/* 3 ── PieChart: Status distribution */}
              <ChartCard
                title="Status Distribution"
                subtitle="Breakdown of all records by current status"
              >
                {pieData.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-10">No status data yet.</p>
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
                          innerRadius={50}
                          labelLine={false}
                          label={renderPieLabel}
                        >
                          {pieData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={PIE_COLOURS[entry.name] || '#94a3b8'}
                              stroke="white"
                              strokeWidth={2}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          content={<CustomTooltip />}
                          formatter={(value, name) => [value, name.replace('_', ' ')]}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    {/* Legend */}
                    <div className="flex flex-col gap-2 min-w-[140px]">
                      {pieData.map(entry => (
                        <div key={entry.name} className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full flex-shrink-0"
                            style={{ backgroundColor: PIE_COLOURS[entry.name] || '#94a3b8' }}
                          />
                          <span className="text-xs text-gray-600">
                            {entry.name.replace('_', ' ')}
                          </span>
                          <span className="text-xs font-semibold text-gray-800 ml-auto">
                            {entry.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </ChartCard>

              {/* 4 ── Risk Score distribution (bonus chart) */}
              <ChartCard
                title="Risk Score Distribution"
                subtitle="How records are spread across risk levels"
              >
                {(() => {
                  const riskBands = [
                    { name: 'Low (0–30)',    count: stats.riskLow    ?? 0, fill: '#22c55e' },
                    { name: 'Medium (31–69)', count: stats.riskMedium ?? 0, fill: '#f59e0b' },
                    { name: 'High (70–100)', count: stats.riskHigh   ?? 0, fill: '#ef4444' },
                  ];
                  return (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart
                        data={riskBands}
                        margin={{ top: 5, right: 10, left: -10, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11, fill: '#6b7280' }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#6b7280' }}
                          allowDecimals={false}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="count" name="Records" radius={[6, 6, 0, 0]}>
                          {riskBands.map((entry, i) => (
                            <Cell key={i} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  );
                })()}
              </ChartCard>

            </div>
          )}

          {/* ── Last updated note ────────────────────────────── */}
          {!loading && !error && (
            <p className="text-xs text-gray-400 text-right mt-6">
              Data reflects records from the last {period === '12' ? '12 months (1 year)' : `${period} months`}.
              Last refreshed: {new Date().toLocaleTimeString()}
            </p>
          )}

        </div>
      </ErrorBoundary>
    </Layout>
  );
}