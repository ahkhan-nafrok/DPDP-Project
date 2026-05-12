// src/components/EmptyState.jsx
import { useNavigate } from 'react-router-dom';

/* ── Illustrations ──────────────────────────────────────────── */
function IllustrationRecords() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="10" width="80" height="80" rx="10" fill="#eef4ff" stroke="#dce8ff" strokeWidth="1.5"/>
      <rect x="32" y="26" width="56" height="6" rx="3" fill="#b3ccff"/>
      <rect x="32" y="38" width="40" height="5" rx="2.5" fill="#dce8ff"/>
      <rect x="32" y="49" width="48" height="5" rx="2.5" fill="#dce8ff"/>
      <rect x="32" y="60" width="34" height="5" rx="2.5" fill="#dce8ff"/>
      <circle cx="90" cy="78" r="18" fill="#1B4F8A"/>
      <path d="M83 78h14M90 71v14" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
    </svg>
  );
}

function IllustrationSearch() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="52" cy="46" r="28" fill="#eef4ff" stroke="#dce8ff" strokeWidth="1.5"/>
      <circle cx="52" cy="46" r="18" fill="#f8faff" stroke="#b3ccff" strokeWidth="1.5"/>
      <path d="M46 40h12M46 46h8M46 52h10" stroke="#7a90b0" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M72 66l14 14" stroke="#1B4F8A" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="72" cy="66" r="4" fill="#1B4F8A"/>
    </svg>
  );
}

function IllustrationError() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="20" width="80" height="60" rx="10" fill="#fff5f5" stroke="#fecaca" strokeWidth="1.5"/>
      <path d="M60 38v18" stroke="#dc2626" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="60" cy="64" r="2.5" fill="#dc2626"/>
      <path d="M36 20L84 20" stroke="#fca5a5" strokeWidth="1" strokeDasharray="4 3"/>
    </svg>
  );
}

function IllustrationSuccess() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="50" r="34" fill="#d1fae5" stroke="#a7f3d0" strokeWidth="1.5"/>
      <circle cx="60" cy="50" r="22" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5"/>
      <path d="M48 50l8 8 16-16" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

const VARIANTS = {
  records: {
    illustration: <IllustrationRecords />,
    title: 'No compliance records yet',
    description: 'Start tracking your DPDP Act obligations by creating your first compliance record.',
    cta: 'Create First Record',
    ctaPath: '/records/new',
  },
  search: {
    illustration: <IllustrationSearch />,
    title: 'No records match your filters',
    description: 'Try adjusting your search terms, status filter, or date range to find what you\'re looking for.',
    cta: null,
  },
  error: {
    illustration: <IllustrationError />,
    title: 'Something went wrong',
    description: 'We couldn\'t load the data. Please check your connection and try again.',
    cta: 'Retry',
  },
  success: {
    illustration: <IllustrationSuccess />,
    title: 'All caught up!',
    description: 'No pending items require your attention right now.',
    cta: null,
  },
};

export default function EmptyState({
  variant = 'records',
  title,
  description,
  cta,
  ctaPath,
  onCta,
}) {
  const navigate = useNavigate();
  const v = VARIANTS[variant] || VARIANTS.records;

  const finalTitle       = title       || v.title;
  const finalDescription = description || v.description;
  const finalCta         = cta         ?? v.cta;
  const finalCtaPath     = ctaPath     || v.ctaPath;

  const handleCta = () => {
    if (onCta) return onCta();
    if (finalCtaPath) navigate(finalCtaPath);
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fade-up">
      {/* Illustration */}
      <div className="mb-5 opacity-90">{v.illustration}</div>

      {/* Text */}
      <h3
        className="text-[16px] font-bold mb-2"
        style={{ color: '#0d1b2e' }}
      >
        {finalTitle}
      </h3>
      <p
        className="text-[13px] leading-relaxed max-w-[300px] mb-6"
        style={{ color: '#7a90b0' }}
      >
        {finalDescription}
      </p>

      {/* CTA */}
      {finalCta && (
        <button
          onClick={handleCta}
          className="btn btn-primary"
        >
          {variant === 'records' && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
          )}
          {finalCta}
        </button>
      )}
    </div>
  );
}