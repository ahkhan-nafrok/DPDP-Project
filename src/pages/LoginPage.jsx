// src/pages/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Admin',   email: 'admin@dpdp.com',   password: 'admin123',   role: 'ADMIN',   color: '#f59e0b' },
  { label: 'Manager', email: 'manager@dpdp.com', password: 'manager123', role: 'MANAGER', color: '#2563eb' },
  { label: 'Viewer',  email: 'viewer@dpdp.com',  password: 'viewer123',  role: 'VIEWER',  color: '#7a90b0' },
];

export default function LoginPage() {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const location    = useLocation();
  const from        = location.state?.from?.pathname || '/dashboard';

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setError(''); setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = acc => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #050f1e 0%, #091e38 45%, #163d6b 100%)' }}
    >
      {/* Ambient blobs */}
      <div
        className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(27,79,138,0.35) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      <div
        className="absolute top-[40%] left-[30%] w-[300px] h-[300px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(14,165,233,0.12) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      <div className="relative w-full max-w-md z-10 animate-fade-up">

        {/* ── Top brand header ───────────────────────── */}
        <div className="text-center mb-8">
          {/* Logo */}
          <div className="inline-flex flex-col items-center">
            <div
              className="w-[68px] h-[68px] rounded-2xl flex items-center justify-center mb-4"
              style={{
                background: 'rgba(255,255,255,0.10)',
                border: '1.5px solid rgba(255,255,255,0.18)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <svg className="w-9 h-9 text-white drop-shadow-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-[22px] font-bold text-white tracking-tight">DPDP Compliance Centre</h1>
            <p className="text-[13px] mt-1" style={{ color: 'rgba(147,196,255,0.70)' }}>
              Digital Personal Data Protection Act 2023
            </p>
          </div>
        </div>

        {/* ── Login card ──────────────────────────────── */}
        <div
          className="rounded-3xl overflow-hidden"
          style={{
            background: 'rgba(255,255,255,0.97)',
            border: '1px solid rgba(255,255,255,0.3)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.2)',
          }}
        >
          {/* Card header strip */}
          <div
            className="h-1.5"
            style={{ background: 'linear-gradient(90deg, #1B4F8A 0%, #2563eb 50%, #0ea5e9 100%)' }}
          />

          <div className="p-7 sm:p-8">
            <h2 className="text-[18px] font-bold mb-1" style={{ color: '#0d1b2e' }}>
              Sign in to your account
            </h2>
            <p className="text-[13px] mb-6" style={{ color: '#7a90b0' }}>
              Access your organisation's compliance portal.
            </p>

            {/* Error banner */}
            {error && (
              <div
                className="mb-5 px-4 py-3 rounded-xl flex items-center gap-2.5 text-[13px] animate-fade-down"
                style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', color: '#991b1b' }}
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-[13px] font-semibold mb-1.5" style={{ color: '#3d5270' }}>
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4" style={{ color: '#aabace' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@organisation.com"
                    autoComplete="email"
                    className="input pl-11"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[13px] font-semibold mb-1.5" style={{ color: '#3d5270' }}>
                  Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4" style={{ color: '#aabace' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="input pl-11 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors"
                    style={{ color: '#aabace' }}
                    tabIndex={-1}
                  >
                    {showPw ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full btn-lg mt-2"
              >
                {loading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-px" style={{ background: '#e1e8f4' }} />
                <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: '#aabace' }}>
                  Demo Access
                </span>
                <div className="flex-1 h-px" style={{ background: '#e1e8f4' }} />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.label}
                    onClick={() => fillDemo(acc)}
                    className="flex flex-col items-center p-3 rounded-xl transition-all duration-150 group min-h-[64px]"
                    style={{ background: '#f8faff', border: '1.5px solid #e1e8f4' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#b3ccff'; e.currentTarget.style.background = '#eef4ff'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e1e8f4'; e.currentTarget.style.background = '#f8faff'; }}
                  >
                    <span
                      className="w-6 h-6 rounded-lg mb-1.5 flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ background: acc.color }}
                    >
                      {acc.label[0]}
                    </span>
                    <span className="text-[12px] font-bold" style={{ color: '#0d1b2e' }}>{acc.label}</span>
                    <span className="text-[10px]" style={{ color: '#aabace' }}>{acc.role}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-center mt-3" style={{ color: '#aabace' }}>
                Click to auto-fill credentials
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[12px] mt-6" style={{ color: 'rgba(147,196,255,0.45)' }}>
          DPDP Act 2023 · Compliance Management System
        </p>
      </div>
    </div>
  );
}