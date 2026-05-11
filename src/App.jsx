// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';

// Pages
import LoginPage          from './pages/LoginPage';
import ListPage           from './pages/ListPage';
import DetailPage         from './pages/DetailPage';
import CreateEditFormPage from './pages/CreateEditFormPage';
import DashboardPage      from './pages/DashboardPage';
import AnalyticsPage      from './pages/AnalyticsPage';

// ─── Route wrapper: ProtectedRoute + Layout + ErrorBoundary ────────────────
function ProtectedPage({ children }) {
  return (
    <ProtectedRoute>
      <Layout>
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </Layout>
    </ProtectedRoute>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Root → redirect to records */}
          <Route path="/" element={<Navigate to="/records" replace />} />

          {/* Protected: Records */}
          <Route
            path="/records"
            element={
              <ProtectedPage>
                <ListPage />
              </ProtectedPage>
            }
          />

          {/* Protected: Create new record */}
          <Route
            path="/records/new"
            element={
              <ProtectedPage>
                <CreateEditFormPage />
              </ProtectedPage>
            }
          />

          {/* Protected: Record detail */}
          <Route
            path="/records/:id"
            element={
              <ProtectedPage>
                <DetailPage />
              </ProtectedPage>
            }
          />

          {/* Protected: Edit existing record */}
          <Route
            path="/records/:id/edit"
            element={
              <ProtectedPage>
                <CreateEditFormPage />
              </ProtectedPage>
            }
          />

          {/* Protected: Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedPage>
                <DashboardPage />
              </ProtectedPage>
            }
          />

          {/* Protected: Analytics */}
          <Route
            path="/analytics"
            element={
              <ProtectedPage>
                <AnalyticsPage />
              </ProtectedPage>
            }
          />

          {/* Catch-all → redirect to records */}
          <Route path="*" element={<Navigate to="/records" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}