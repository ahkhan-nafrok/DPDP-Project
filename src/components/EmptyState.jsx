// src/components/EmptyState.jsx
import { useNavigate } from 'react-router-dom';

export default function EmptyState({ message = 'No records found.', showCreate = true }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center mb-5">
        <svg className="w-10 h-10 text-[#1B4F8A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-gray-700 mb-1">{message}</h3>
      <p className="text-sm text-gray-400 mb-6 max-w-xs">
        Compliance records track your DPDP Act obligations. Create your first record to get started.
      </p>
      {showCreate && (
        <button
          onClick={() => navigate('/records/new')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B4F8A] text-white text-sm font-medium rounded-xl hover:bg-[#163d6b] transition-colors min-h-[44px]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Record
        </button>
      )}
    </div>
  );
}