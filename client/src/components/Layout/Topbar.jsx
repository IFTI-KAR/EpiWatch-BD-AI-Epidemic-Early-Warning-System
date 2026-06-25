import { useAlerts } from '../../context/AlertContext';
import { Bell, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

export default function Topbar({ title }) {
  const { activeAlerts, refetch } = useAlerts();

  return (
    <header className="topbar">
      <h1 className="topbar-title">{title}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Live timestamp */}
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {format(new Date(), 'dd MMM yyyy, HH:mm')}
        </span>

        {/* Active alerts indicator */}
        {activeAlerts.length > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '4px 10px', borderRadius: 20,
            background: 'var(--risk-critical-bg)',
            border: '1px solid rgba(239,68,68,0.3)',
            color: 'var(--risk-critical)',
            fontSize: 12, fontWeight: 600,
            animation: 'pulse-critical 2s infinite'
          }}>
            <Bell size={12} />
            {activeAlerts.length} Active Alert{activeAlerts.length > 1 ? 's' : ''}
          </div>
        )}

        <button
          className="btn btn-ghost"
          style={{ padding: '6px 10px' }}
          onClick={refetch}
          title="Refresh data"
        >
          <RefreshCw size={14} />
        </button>
      </div>
    </header>
  );
}
