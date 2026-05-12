// src/components/ErrorBoundary.jsx
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary caught]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center animate-fade-up"
      >
        {/* Icon */}
        <div
          className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center mb-5"
          style={{
            background: 'linear-gradient(135deg,#fff5f5,#fee2e2)',
            border: '1.5px solid #fecaca',
            boxShadow: '0 4px 20px rgba(220,38,38,0.12)',
          }}
        >
          <svg className="w-9 h-9" style={{ color: '#dc2626' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
              d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
        </div>

        {/* Heading */}
        <h2
          className="text-[20px] font-bold mb-2"
          style={{ color: '#0d1b2e' }}
        >
          Something went wrong
        </h2>
        <p
          className="text-[14px] leading-relaxed max-w-sm mb-7"
          style={{ color: '#7a90b0' }}
        >
          An unexpected error occurred in this section. Your data is safe — please refresh or go back to continue.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Page
          </button>
          <a
            href="/records"
            className="btn btn-secondary"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Records
          </a>
        </div>

        {/* Dev-only error detail */}
        {import.meta.env.DEV && this.state.error && (
          <div
            className="mt-8 p-4 rounded-xl text-left max-w-xl w-full overflow-auto"
            style={{ background: '#0d1b2e', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-2">
              Dev Error Details
            </p>
            <pre className="text-[11px] text-green-300 font-mono leading-relaxed whitespace-pre-wrap break-words">
              {this.state.error.toString()}
            </pre>
          </div>
        )}
      </div>
    );
  }
}