// src/components/Navbar.jsx
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

const NAV_LINKS = [
  {
    to: '/records',
    label: 'Records',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M4 5a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10-2a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1v-6z" />
      </svg>
    ),
  },
  {
    to: '/analytics',
    label: 'Analytics',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

const ROLE_COLOURS = {
  ADMIN:   'bg-amber-400/20 text-amber-300 border-amber-400/30',
  MANAGER: 'bg-blue-400/20 text-blue-300 border-blue-400/30',
  VIEWER:  'bg-slate-400/20 text-slate-300 border-slate-400/30',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); setDropdownOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <header
      style={{
        background: scrolled
          ? 'rgba(8, 20, 40, 0.97)'
          : 'linear-gradient(90deg, #060f1e 0%, #091e38 40%, #163d6b 100%)',
        backdropFilter: scrolled ? 'blur(24px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(24px)' : 'none',
        boxShadow: scrolled
          ? '0 1px 0 rgba(255,255,255,0.06), 0 8px 32px rgba(0,0,0,0.4)'
          : '0 1px 0 rgba(255,255,255,0.05), 0 4px 20px rgba(0,0,0,0.25)',
      }}
      className="sticky top-0 z-50 transition-all duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-4">

        {/* ── Brand ────────────────────────────────────────── */}
        <NavLink
          to="/dashboard"
          className="flex items-center gap-3 flex-shrink-0 group"
        >
          {/* Logo mark */}
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 100%)',
              border: '1px solid rgba(255,255,255,0.15)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
            }}
          >
            <svg className="w-5 h-5 text-white drop-shadow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          {/* Brand text */}
          <div className="leading-tight">
            <p className="text-[15px] font-bold text-white tracking-tight">DPDP</p>
            <p
              className="text-[10px] font-medium tracking-wider"
              style={{ color: 'rgba(147,196,255,0.75)' }}
            >
              COMPLIANCE CENTRE
            </p>
          </div>
        </NavLink>

        {/* ── Desktop nav ──────────────────────────────────── */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center max-w-sm mx-auto">
          {NAV_LINKS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 min-h-[44px] group ${
                  isActive
                    ? 'text-white'
                    : 'text-blue-200/70 hover:text-white hover:bg-white/[0.07]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute inset-0 rounded-xl"
                      style={{
                        background: 'rgba(255,255,255,0.12)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)',
                      }}
                    />
                  )}
                  <span className="relative z-10 opacity-80 group-hover:opacity-100 transition-opacity">{icon}</span>
                  <span className="relative z-10">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* ── Right section ────────────────────────────────── */}
        <div className="flex items-center gap-2 flex-shrink-0">

          {/* New Record button */}
          <button
            onClick={() => navigate('/records/new')}
            className="hidden sm:flex items-center gap-2 px-4 py-2 text-[13px] font-semibold text-white rounded-xl min-h-[44px] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #1B4F8A 0%, #2563eb 100%)',
              border: '1px solid rgba(255,255,255,0.2)',
              boxShadow: '0 2px 10px rgba(27,79,138,0.4), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            New
          </button>

          {/* Divider */}
          <div className="hidden sm:block w-px h-6 bg-white/10" />

          {/* User dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(o => !o)}
              className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-white/[0.08] transition-all duration-200 min-h-[44px] group"
            >
              {/* Avatar */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #2563eb 0%, #1B4F8A 100%)',
                  border: '1.5px solid rgba(255,255,255,0.25)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                }}
              >
                {initials}
              </div>
              {/* User info */}
              <div className="hidden sm:block text-left">
                <p className="text-[13px] font-semibold text-white leading-tight">
                  {user?.name?.split(' ')[0] || 'User'}
                </p>
                <span
                  className={`inline-block text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded-full border ${ROLE_COLOURS[user?.role] || ROLE_COLOURS.VIEWER}`}
                >
                  {user?.role}
                </span>
              </div>
              <svg
                className={`w-3.5 h-3.5 text-blue-300/60 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown panel */}
            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                <div
                  className="absolute right-0 top-full mt-2 w-56 z-20 rounded-2xl overflow-hidden animate-fade-down"
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e1e8f4',
                    boxShadow: '0 20px 48px rgba(13,27,46,0.18), 0 8px 16px rgba(13,27,46,0.08)',
                  }}
                >
                  {/* User header */}
                  <div
                    className="px-4 py-3.5 border-b border-gray-100"
                    style={{ background: 'linear-gradient(135deg, #f8faff 0%, #eef4ff 100%)' }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #2563eb, #1B4F8A)' }}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-gray-900 truncate">{user?.name}</p>
                        <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Nav shortcuts */}
                  <div className="p-2">
                    {NAV_LINKS.map(({ to, label, icon }) => (
                      <button
                        key={to}
                        onClick={() => { navigate(to); setDropdownOpen(false); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-gray-600 hover:bg-blue-50 hover:text-[#1B4F8A] transition-colors min-h-[44px] text-left group"
                      >
                        <span className="text-gray-400 group-hover:text-[#1B4F8A] transition-colors">{icon}</span>
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="h-px bg-gray-100 mx-3" />

                  {/* Sign out */}
                  <div className="p-2">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-red-600 hover:bg-red-50 transition-colors min-h-[44px] font-medium"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(o => !o)}
            className="md:hidden p-2.5 rounded-xl hover:bg-white/10 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <div className="relative w-5 h-4 flex flex-col justify-between">
              <span
                className={`block h-0.5 bg-white rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? 'rotate-45 translate-y-[7px]' : ''
                }`}
              />
              <span
                className={`block h-0.5 bg-white rounded-full transition-all duration-200 ${
                  menuOpen ? 'opacity-0 scale-x-0' : ''
                }`}
              />
              <span
                className={`block h-0.5 bg-white rounded-full transition-all duration-300 origin-center ${
                  menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* ── Mobile menu ──────────────────────────────────────── */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
        style={{
          background: 'rgba(6,15,30,0.95)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="px-4 py-3 space-y-1">
          {NAV_LINKS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all min-h-[44px] ${
                  isActive
                    ? 'bg-white/12 text-white border border-white/15'
                    : 'text-blue-200/70 hover:bg-white/07 hover:text-white'
                }`
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
          <button
            onClick={() => { navigate('/records/new'); setMenuOpen(false); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold text-white min-h-[44px] transition-all"
            style={{
              background: 'linear-gradient(135deg, #1B4F8A, #2563eb)',
              border: '1px solid rgba(255,255,255,0.2)',
              marginTop: '8px',
            }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            New Record
          </button>
        </div>

        {/* Mobile user info */}
        <div
          className="mx-4 mb-4 p-3 rounded-xl flex items-center gap-3"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #2563eb, #1B4F8A)' }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-blue-300/60 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}