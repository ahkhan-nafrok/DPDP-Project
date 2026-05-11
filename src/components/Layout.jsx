// src/components/Layout.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Wraps all authenticated pages with the Navbar and a max-width content area.
// ─────────────────────────────────────────────────────────────────────────────

import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>
    </div>
  );
}