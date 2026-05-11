// src/components/LoadingSkeleton.jsx
function SkeletonBlock({ className }) {
  return <div className={`bg-gray-100 rounded-lg animate-pulse ${className}`} />;
}

export default function LoadingSkeleton({ type = 'table', rows = 6 }) {
  if (type === 'detail') {
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-6 animate-pulse">
        <SkeletonBlock className="h-8 w-64" />
        <SkeletonBlock className="h-4 w-40" />
        <div className="bg-white border border-gray-100 rounded-2xl p-6 grid grid-cols-2 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <SkeletonBlock className="h-3 w-20" />
              <SkeletonBlock className="h-5 w-36" />
            </div>
          ))}
        </div>
        <SkeletonBlock className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (type === 'cards') {
    return (
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-8 w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="h-10 w-32" />
      </div>
      <SkeletonBlock className="h-12 w-full mb-4 rounded-xl" />
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="border-b border-gray-100 px-5 py-3 flex gap-6">
          {['w-12', 'w-48', 'w-28', 'w-24', 'w-20'].map((w, i) => (
            <SkeletonBlock key={i} className={`h-3 ${w}`} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="border-b border-gray-50 px-5 py-4 flex gap-6 items-center">
            {['w-10', 'w-52', 'w-24', 'w-28', 'w-20', 'w-16'].map((w, j) => (
              <SkeletonBlock key={j} className={`h-4 ${w}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}