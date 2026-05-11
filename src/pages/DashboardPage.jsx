// src/pages/DashboardPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import recordService from '../services/recordService';
import KpiCard from '../components/KpiCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';

const BAR_COLOURS = ['#1B4F8A', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs font-semibold text-gray-500 mb-1">{label}</p>
      <p className="text-lg font-bold text-[#1B4F8A]">{payload[0].value} <span className="text-xs font-normal text-gray-400">records</span></p>
    </div>
  );
};

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recordService.getStats()
      .then(setStats)
      .finally(() => setLoading(false));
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

  return (
    <div className="space-y-6">
      {/* Welcome bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {greet()}, {user?.name?.split(' ')[0] || 'User'} 👋
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => navigate('/records/new')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1B4F8A] text-white text-sm font-semibold rounded-xl hover:bg-[#163d6b] transition-colors min-h-[44px]"
        >
          + New Record
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
      </div>

      {/* Compliance rate banner */}
      <div className="bg-gradient-to-r from-[#1B4F8A] to-[#1e6ab5] rounded-2xl p-5 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-blue-200 text-sm font-medium">Overall Compliance Rate</p>
            <p className="text-4xl font-bold mt-1">{complianceRate}<span className="text-xl text-blue-200">%</span></p>
            <p className="text-blue-200 text-sm mt-1">{stats?.inProgress || 0} items in progress</p>
          </div>
          <div className="text-right">
            <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: `${complianceRate}%` }} />
            </div>
            <p className="text-blue-200 text-xs mt-2">{stats?.compliant} of {stats?.total} compliant</p>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Bar chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-gray-800">Records by Category</h2>
              <p className="text-xs text-gray-400 mt-0.5">{stats?.total} total records across {categoryData.length} categories</p>
            </div>
            <button
              onClick={() => navigate('/analytics')}
              className="text-xs text-[#1B4F8A] hover:underline font-medium"
            >
              View full analytics →
            </button>
          </div>
          {categoryData.length === 0 ? (
            <p className="text-gray-300 text-sm text-center py-12">No data yet. Create records to see the chart.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData} margin={{ top: 5, right: 5, left: -20, bottom: 60 }}>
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
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-sm font-bold text-gray-800 mb-5">Status Breakdown</h2>
          <div className="space-y-4">
            {[
              { label: 'Compliant',     value: stats?.compliant || 0,    colour: 'bg-emerald-400', text: 'text-emerald-700' },
              { label: 'Non-Compliant', value: stats?.nonCompliant || 0, colour: 'bg-red-400',     text: 'text-red-700' },
              { label: 'In Progress',   value: stats?.inProgress || 0,   colour: 'bg-blue-400',    text: 'text-blue-700' },
              { label: 'Pending',       value: stats?.pending || 0,      colour: 'bg-amber-400',   text: 'text-amber-700' },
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
                    <div className={`h-full rounded-full ${item.colour} transition-all`} style={{ width: `${pct}%` }} />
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
    </div>
  );
}