import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './pages/Dashboard';
import MapPage from './pages/Map';
import AlertsPage from './pages/Alerts';
import NewsPage from './pages/News';
import HospitalsPage from './pages/Hospitals';
import DistrictPage from './pages/District';
import Login from './pages/Login';

// Protected layout — renders sidebar + content, redirects to login if not authed
function ProtectedLayout() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ marginLeft: 'var(--sidebar-width)' }}>
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AlertProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
                fontSize: 13
              }
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/"              element={<Dashboard />} />
              <Route path="/map"           element={<MapPage />} />
              <Route path="/alerts"        element={<AlertsPage />} />
              <Route path="/news"          element={<NewsPage />} />
              <Route path="/hospitals"     element={<HospitalsPage />} />
              <Route path="/district/:id"  element={<DistrictPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AlertProvider>
    </AuthProvider>
  );
}
