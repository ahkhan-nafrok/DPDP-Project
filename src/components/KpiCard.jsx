// src/components/KpiCard.jsx
export default function KpiCard({ title, value, icon, trend, trendLabel, colorClass = 'text-[#1B4F8A]', bgClass = 'bg-blue-50' }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{title}</span>
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg ${bgClass}`}>{icon}</span>
      </div>
      <div className="flex items-end justify-between">
        <span className={`text-3xl font-bold tracking-tight ${colorClass}`}>
          {value ?? '—'}
        </span>
        {trend !== undefined && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      {trendLabel && <p className="text-xs text-gray-400">{trendLabel}</p>}
    </div>
  );
}