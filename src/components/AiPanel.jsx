// src/components/AiPanel.jsx
import { useState } from 'react';
import aiService from '../services/aiService';

/* ── Priority badge ─────────────────────────────────────────── */
const PRIORITY_CFG = {
  HIGH:   { bg: 'rgba(220,38,38,0.08)',   text: '#991b1b', border: 'rgba(220,38,38,0.2)',   dot: '#dc2626', label: 'HIGH'   },
  MEDIUM: { bg: 'rgba(217,119,6,0.08)',   text: '#78350f', border: 'rgba(217,119,6,0.2)',   dot: '#d97706', label: 'MEDIUM' },
  LOW:    { bg: 'rgba(5,150,105,0.08)',   text: '#065f46', border: 'rgba(5,150,105,0.2)',   dot: '#059669', label: 'LOW'    },
};

function PriorityBadge({ priority }) {
  const c = PRIORITY_CFG[priority] || PRIORITY_CFG.LOW;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0"
      style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c.dot }} />
      {c.label}
    </span>
  );
}

/* ── Spinner ────────────────────────────────────────────────── */
function Spinner({ size = 5, color = '#1B4F8A' }) {
  return (
    <svg
      className={`w-${size} h-${size} animate-spin flex-shrink-0`}
      fill="none" viewBox="0 0 24 24"
      style={{ color }}
    >
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-80" fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

/* ── Tab definitions ────────────────────────────────────────── */
const TABS = [
  {
    key: 'recommend',
    label: 'Recommendations',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    key: 'report',
    label: 'Generate Report',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    key: 'ask',
    label: 'Ask AI',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
];

const SAMPLE_QUESTIONS = [
  'What are the DPDP Act penalties for data breaches?',
  'What constitutes valid consent under DPDP?',
  'What rights do data principals have?',
];

/* ═══════════════════════════════════════════════════════════ */
export default function AiPanel({ record }) {
  const [tab, setTab] = useState('recommend');

  // Recommendations state
  const [recLoading, setRecLoading] = useState(false);
  const [recResult,  setRecResult]  = useState(null);
  const [recError,   setRecError]   = useState(null);

  // Report / stream state
  const [streamText,   setStreamText]   = useState('');
  const [streaming,    setStreaming]    = useState(false);
  const [streamCancel, setStreamCancel] = useState(null);
  const [streamDone,   setStreamDone]   = useState(false);

  // Ask / RAG state
  const [question,   setQuestion]   = useState('');
  const [askLoading, setAskLoading] = useState(false);
  const [askResult,  setAskResult]  = useState(null);
  const [askError,   setAskError]   = useState(null);

  /* ── Handlers ─────────────────────────────────────────── */
  const handleRecommend = async () => {
    setRecLoading(true); setRecResult(null); setRecError(null);
    try   { setRecResult(await aiService.getRecommendations(record)); }
    catch (e) { setRecError(e.message || 'AI service unavailable. Please retry.'); }
    finally   { setRecLoading(false); }
  };

  const handleStream = () => {
    if (streaming && streamCancel) { streamCancel.cancel(); setStreaming(false); return; }
    setStreamText(''); setStreamDone(false); setStreaming(true);
    const streamer = aiService.streamReport(record, {
      onToken: chunk => setStreamText(prev => prev + chunk),
      onDone:  ()    => { setStreaming(false); setStreamDone(true); },
      onError: ()    => { setStreaming(false); },
    });
    setStreamCancel(streamer);
    streamer.start();
  };

  const handleAsk = async e => {
    e.preventDefault();
    if (!question.trim()) return;
    setAskLoading(true); setAskResult(null); setAskError(null);
    try   { setAskResult(await aiService.query(question)); }
    catch { setAskError('Could not retrieve an answer. Please try again.'); }
    finally { setAskLoading(false); }
  };

  /* ── Render ───────────────────────────────────────────── */
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: '#ffffff', border: '1px solid #e1e8f4', boxShadow: '0 1px 3px rgba(13,27,46,0.06)' }}
    >
      {/* ── Panel header ─────────────────────────────── */}
      <div
        className="px-6 py-4 flex items-center justify-between flex-wrap gap-3"
        style={{
          background: 'linear-gradient(135deg, #f8faff 0%, #eef4ff 100%)',
          borderBottom: '1px solid #e1e8f4',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#1B4F8A,#2563eb)', boxShadow: '0 2px 8px rgba(27,79,138,0.25)' }}
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-[14px] font-bold" style={{ color: '#0d1b2e' }}>AI Analysis</h2>
            <p className="text-[11px]" style={{ color: '#7a90b0' }}>LLaMA 3.3-70b · Groq · ChromaDB RAG</p>
          </div>
        </div>
        {/* Online indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)' }}>
          <span className="relative flex w-2 h-2">
            <span className="animate-ping absolute inset-0 rounded-full bg-emerald-400 opacity-50" />
            <span className="relative rounded-full w-2 h-2 bg-emerald-500" />
          </span>
          <span className="text-[11px] font-semibold text-emerald-700">AI Online</span>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────── */}
      <div className="flex border-b" style={{ borderColor: '#e1e8f4' }}>
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="flex-1 flex items-center justify-center gap-2 py-3 text-[12px] font-semibold transition-all duration-150 min-h-[44px] relative"
            style={{
              color:   tab === t.key ? '#1B4F8A' : '#7a90b0',
              background: tab === t.key ? 'rgba(27,79,138,0.04)' : 'transparent',
            }}
          >
            {tab === t.key && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full"
                style={{ background: 'linear-gradient(90deg,#1B4F8A,#2563eb)' }}
              />
            )}
            <span className={tab === t.key ? 'text-[#1B4F8A]' : 'text-gray-400'}>{t.icon}</span>
            <span className="hidden sm:block">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6">

        {/* ── RECOMMENDATIONS ──────────────────────────── */}
        {tab === 'recommend' && (
          <div className="space-y-4">
            {!recResult && !recLoading && !recError && (
              <div className="text-center py-8">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'rgba(27,79,138,0.08)', border: '1px solid rgba(27,79,138,0.15)' }}
                >
                  <svg className="w-7 h-7 text-[#1B4F8A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <p className="text-[13px] mb-5 max-w-xs mx-auto" style={{ color: '#7a90b0' }}>
                  Get AI-powered compliance recommendations tailored to this record's category, status, and risk score.
                </p>
                <button onClick={handleRecommend} className="btn btn-primary">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Analyse with AI
                </button>
              </div>
            )}

            {recLoading && (
              <div className="flex flex-col items-center py-10 gap-3">
                <Spinner size={8} />
                <p className="text-[13px]" style={{ color: '#7a90b0' }}>AI is analysing this compliance record…</p>
              </div>
            )}

            {recError && !recLoading && (
              <div className="p-4 rounded-xl flex items-start gap-3" style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)' }}>
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-[13px] text-red-700 font-medium">{recError}</p>
                  <button onClick={handleRecommend} className="text-[12px] text-red-600 underline underline-offset-2 mt-1 hover:no-underline">
                    Retry
                  </button>
                </div>
              </div>
            )}

            {recResult && !recLoading && (
              <div className="space-y-3 animate-fade-up">
                {recResult.is_fallback && (
                  <div className="flex items-center gap-2 text-[12px] px-3 py-2 rounded-lg" style={{ background: 'rgba(217,119,6,0.06)', border: '1px solid rgba(217,119,6,0.2)', color: '#78350f' }}>
                    <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Using cached response — live AI may be rate-limited
                  </div>
                )}
                {recResult.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    className="flex gap-3 p-4 rounded-xl transition-all duration-150 hover:shadow-sm"
                    style={{ background: '#f8faff', border: '1px solid #e1e8f4' }}
                  >
                    <PriorityBadge priority={rec.priority} />
                    <p className="text-[13px] leading-relaxed" style={{ color: '#3d5270' }}>
                      {rec.description}
                    </p>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2">
                  <p className="text-[11px]" style={{ color: '#aabace' }}>
                    {recResult.meta?.model_used || 'llama-3.3-70b'} · {recResult.meta?.tokens_used ?? '—'} tokens
                  </p>
                  <button
                    onClick={handleRecommend}
                    className="text-[12px] font-medium hover:text-[#1B4F8A] transition-colors flex items-center gap-1"
                    style={{ color: '#7a90b0' }}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── REPORT ───────────────────────────────────── */}
        {tab === 'report' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={handleStream}
                className={streaming ? 'btn btn-danger' : 'btn btn-primary'}
              >
                {streaming ? (
                  <><Spinner size={4} color="#dc2626" /> Stop Streaming</>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Generate Report
                  </>
                )}
              </button>
              {streamDone && (
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-emerald-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  Report complete
                </span>
              )}
            </div>

            {!streamText && !streaming && (
              <div
                className="flex flex-col items-center justify-center py-8 rounded-xl text-center"
                style={{ background: '#f8faff', border: '1px dashed #dce8ff' }}
              >
                <p className="text-[13px]" style={{ color: '#7a90b0' }}>
                  Click "Generate Report" to stream a full DPDP compliance analysis for this record.
                </p>
              </div>
            )}

            {(streamText || streaming) && (
              <div
                className="rounded-xl overflow-hidden"
                style={{ border: '1px solid #e1e8f4', boxShadow: '0 1px 3px rgba(13,27,46,0.04)' }}
              >
                {/* Code-like header */}
                <div
                  className="flex items-center gap-2 px-4 py-2.5"
                  style={{ background: '#0d1b2e', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
                  </div>
                  <span className="text-[11px] ml-2 font-mono" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    compliance-report.md
                  </span>
                  {streaming && (
                    <div className="ml-auto flex items-center gap-1.5">
                      <Spinner size={3} color="#34d399" />
                      <span className="text-[10px] text-emerald-400">Streaming…</span>
                    </div>
                  )}
                </div>
                <div
                  className="p-4 max-h-96 overflow-y-auto"
                  style={{ background: '#f8faff' }}
                >
                  <pre className="text-[12.5px] text-text-secondary whitespace-pre-wrap leading-relaxed font-mono">
                    {streamText}
                    {streaming && (
                      <span
                        className="inline-block w-[2px] h-[14px] ml-0.5 align-middle animate-pulse"
                        style={{ background: '#1B4F8A' }}
                      />
                    )}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ASK / RAG ────────────────────────────────── */}
        {tab === 'ask' && (
          <div className="space-y-4">
            <form onSubmit={handleAsk} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="e.g. What are the penalties for data breach?"
                className="input flex-1"
              />
              <button
                type="submit"
                disabled={!question.trim() || askLoading}
                className="btn btn-primary flex-shrink-0 px-5"
              >
                {askLoading ? <Spinner size={4} color="white" /> : 'Ask'}
              </button>
            </form>

            {askLoading && (
              <div className="flex items-center gap-3 py-4 text-[13px]" style={{ color: '#7a90b0' }}>
                <Spinner size={5} />
                Searching knowledge base…
              </div>
            )}

            {askError && (
              <p className="text-[13px] text-red-600 p-3 rounded-xl" style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.15)' }}>
                {askError}
              </p>
            )}

            {askResult && !askLoading && (
              <div className="space-y-3 animate-fade-up">
                <div className="p-4 rounded-xl" style={{ background: 'rgba(27,79,138,0.05)', border: '1px solid rgba(27,79,138,0.15)' }}>
                  <p className="text-[13px] leading-relaxed" style={{ color: '#0d1b2e' }}>
                    {askResult.answer}
                  </p>
                </div>
                {askResult.sources?.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide mb-2" style={{ color: '#aabace' }}>Sources</p>
                    <div className="flex flex-wrap gap-2">
                      {askResult.sources.map((s, i) => (
                        <span key={i} className="text-[11px] px-2.5 py-1 rounded-full" style={{ background: '#eef4ff', color: '#3d5270', border: '1px solid #dce8ff' }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {!askResult && !askLoading && !askError && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide mb-3" style={{ color: '#aabace' }}>Try asking</p>
                <div className="space-y-2">
                  {SAMPLE_QUESTIONS.map(q => (
                    <button
                      key={q}
                      onClick={() => setQuestion(q)}
                      className="w-full text-left flex items-center gap-2.5 text-[13px] px-4 py-2.5 rounded-xl transition-all duration-150 group min-h-[44px]"
                      style={{ background: '#f8faff', border: '1px solid #e1e8f4', color: '#3d5270' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#eef4ff'; e.currentTarget.style.borderColor = '#b3ccff'; e.currentTarget.style.color = '#1B4F8A'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#f8faff'; e.currentTarget.style.borderColor = '#e1e8f4'; e.currentTarget.style.color = '#3d5270'; }}
                    >
                      <svg className="w-3.5 h-3.5 flex-shrink-0 text-[#1B4F8A] opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}