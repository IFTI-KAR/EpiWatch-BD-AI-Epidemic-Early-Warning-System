import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity, Map, Bell, Newspaper, Hospital, LogOut,
  Shield, AlertTriangle, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Activity, end: true },
  { to: '/map', label: 'District Map', icon: Map },
  { to: '/alerts', label: 'Alerts', icon: Bell, badge: true },
  { to: '/news', label: 'News Feed', icon: Newspaper },
  { to: '/hospitals', label: 'Hospitals', icon: Hospital },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { activeAlerts } = useAlerts();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #00d4ff, #a78bfa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Shield size={18} color="#000" strokeWidth={2.5} />
          </div>
          <div>
            <div className="logo-title">EpiWatch BD</div>
            <div className="logo-sub">Disease Radar</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Surveillance</div>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon className="nav-icon" size={16} />
            <span style={{ flex: 1 }}>{label}</span>
            {badge && activeAlerts.length > 0 && (
              <span style={{
                background: 'var(--risk-critical)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 10,
                minWidth: 18,
                textAlign: 'center'
              }}>
                {activeAlerts.length}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px' }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <User size={14} color="var(--text-secondary)" />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {user.name}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  {user.role?.replace('_', ' ')}
                </div>
              </div>
            </div>
          </div>
        )}
        <button className="nav-item btn-ghost" style={{ width: '100%', border: 'none' }} onClick={handleLogout}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
