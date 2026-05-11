// src/components/AiPanel.jsx
import { useState } from 'react';
import aiService from '../services/aiService';

function PriorityBadge({ priority }) {
  const cfg = {
    HIGH:   'bg-red-50 text-red-700 border-red-200',
    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
    LOW:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${cfg[priority] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
      {priority}
    </span>
  );
}

function Spinner({ size = 4 }) {
  return (
    <svg className={`w-${size} h-${size} animate-spin text-[#1B4F8A]`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export default function AiPanel({ record }) {
  const [tab, setTab] = useState('recommend'); // 'recommend' | 'report' | 'ask'
  const [recLoading, setRecLoading] = useState(false);
  const [recResult, setRecResult] = useState(null);
  const [recError, setRecError] = useState(null);

  const [streamText, setStreamText] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [streamCancel, setStreamCancel] = useState(null);
  const [streamDone, setStreamDone] = useState(false);

  const [question, setQuestion] = useState('');
  const [askLoading, setAskLoading] = useState(false);
  const [askResult, setAskResult] = useState(null);
  const [askError, setAskError] = useState(null);

  const handleRecommend = async () => {
    setRecLoading(true);
    setRecResult(null);
    setRecError(null);
    try {
      const data = await aiService.getRecommendations(record);
      setRecResult(data);
    } catch (e) {
      setRecError(e.message || 'AI service unavailable. Please retry.');
    } finally {
      setRecLoading(false);
    }
  };

  const handleStream = () => {
    if (streaming && streamCancel) { streamCancel.cancel(); setStreaming(false); return; }
    setStreamText('');
    setStreamDone(false);
    setStreaming(true);
    const streamer = aiService.streamReport(record, {
      onToken: (chunk) => setStreamText(prev => prev + chunk),
      onDone:  () => { setStreaming(false); setStreamDone(true); },
      onError: () => { setStreaming(false); },
    });
    setStreamCancel(streamer);
    streamer.start();
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAskLoading(true);
    setAskResult(null);
    setAskError(null);
    try {
      const data = await aiService.query(question);
      setAskResult(data);
    } catch {
      setAskError('Could not retrieve an answer. Please try again.');
    } finally {
      setAskLoading(false);
    }
  };

  const tabs = [
    { key: 'recommend', label: 'Recommendations' },
    { key: 'report',    label: 'Generate Report' },
    { key: 'ask',       label: 'Ask AI (RAG)'    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-gray-800">AI Analysis</h2>
          <p className="text-xs text-gray-400 mt-0.5">LLaMA 3.3-70b via Groq · ChromaDB RAG</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-gray-400">AI Online</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 text-sm font-medium py-3 transition-colors min-h-[44px] ${
              tab === t.key
                ? 'text-[#1B4F8A] border-b-2 border-[#1B4F8A] bg-blue-50/50'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        {/* ── RECOMMENDATIONS TAB ── */}
        {tab === 'recommend' && (
          <div className="space-y-4">
            {!recResult && !recLoading && !recError && (
              <div className="text-center py-6">
                <p className="text-sm text-gray-400 mb-4">
                  Get AI-powered compliance recommendations based on this record's category, status, and risk score.
                </p>
                <button
                  onClick={handleRecommend}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B4F8A] text-white text-sm font-semibold rounded-xl hover:bg-[#163d6b] transition-colors min-h-[44px]"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Ask AI
                </button>
              </div>
            )}

            {recLoading && (
              <div className="flex flex-col items-center py-8 gap-3">
                <Spinner size={8} />
                <p className="text-sm text-gray-500">AI is analysing this compliance record…</p>
              </div>
            )}

            {recError && !recLoading && (
              <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                <p className="text-sm text-red-600 mb-2">{recError}</p>
                <button onClick={handleRecommend} className="text-xs font-medium text-red-600 underline underline-offset-2">
                  Retry
                </button>
              </div>
            )}

            {recResult && !recLoading && (
              <div className="space-y-3">
                {recResult.is_fallback && (
                  <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg inline-flex items-center gap-1">
                    ⚠ Using cached response — live AI may be rate-limited
                  </p>
                )}
                {recResult.recommendations.map((rec, i) => (
                  <div key={i} className="flex gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                    <PriorityBadge priority={rec.priority} />
                    <p className="text-sm text-gray-700 leading-relaxed">{rec.description}</p>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-1">
                  <p className="text-xs text-gray-300">
                    Model: {recResult.meta?.model_used || 'llama-3.3-70b'} · {recResult.meta?.tokens_used} tokens
                  </p>
                  <button onClick={handleRecommend} className="text-xs text-gray-400 hover:text-[#1B4F8A] transition-colors">
                    Refresh ↺
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── REPORT TAB ── */}
        {tab === 'report' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleStream}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl transition-colors min-h-[44px] ${
                  streaming
                    ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                    : 'bg-[#1B4F8A] text-white hover:bg-[#163d6b]'
                }`}
              >
                {streaming ? (
                  <><Spinner size={4} /> Stop streaming</>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Generate Report
                  </>
                )}
              </button>
              {streamDone && <span className="text-xs text-emerald-600 font-medium">✓ Complete</span>}
            </div>

            {(streamText || streaming) && (
              <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 max-h-96 overflow-y-auto">
                <pre className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed font-mono">
                  {streamText}
                  {streaming && <span className="inline-block w-2 h-4 bg-[#1B4F8A] ml-0.5 animate-pulse align-middle" />}
                </pre>
              </div>
            )}

            {!streamText && !streaming && (
              <p className="text-sm text-gray-400 text-center py-4">
                Click "Generate Report" to stream a full DPDP compliance report for this record.
              </p>
            )}
          </div>
        )}

        {/* ── ASK / RAG TAB ── */}
        {tab === 'ask' && (
          <div className="space-y-4">
            <form onSubmit={handleAsk} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="e.g. What are the penalties for data breach?"
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F8A] focus:border-transparent transition min-h-[44px]"
              />
              <button
                type="submit"
                disabled={!question.trim() || askLoading}
                className="px-4 py-2.5 bg-[#1B4F8A] text-white text-sm font-semibold rounded-xl hover:bg-[#163d6b] disabled:opacity-40 transition-colors min-h-[44px]"
              >
                {askLoading ? <Spinner size={4} /> : 'Ask'}
              </button>
            </form>

            {askLoading && (
              <div className="flex items-center gap-3 py-4 text-sm text-gray-500">
                <Spinner size={5} />
                Searching knowledge base…
              </div>
            )}

            {askError && <p className="text-sm text-red-500">{askError}</p>}

            {askResult && !askLoading && (
              <div className="space-y-3">
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-sm text-gray-800 leading-relaxed">{askResult.answer}</p>
                </div>
                {askResult.sources?.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-400 mb-1.5">Sources:</p>
                    <div className="flex flex-wrap gap-2">
                      {askResult.sources.map((s, i) => (
                        <span key={i} className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-lg">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {!askResult && !askLoading && !askError && (
              <div className="space-y-2">
                <p className="text-xs text-gray-400">Try asking:</p>
                {['What are the DPDP penalties?', 'What is valid consent?', 'What are data principal rights?'].map(q => (
                  <button
                    key={q}
                    onClick={() => setQuestion(q)}
                    className="block text-left w-full text-sm text-[#1B4F8A] hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
                  >
                    → {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}