import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

const LEVEL_ICONS = {
  CRITICAL: <AlertTriangle size={16} color="var(--risk-critical)" />,
  HIGH:     <AlertTriangle size={16} color="var(--risk-high)" />,
  MODERATE: <Clock size={16} color="var(--risk-moderate)" />,
};

export default function AlertFeed({ alerts = [], compact = false, onAcknowledge }) {
  if (!alerts.length) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
        <CheckCircle size={32} style={{ margin: '0 auto 8px', color: 'var(--risk-low)' }} />
        <div>No active alerts</div>
      </div>
    );
  }

  return (
    <div>
      {alerts.map((alert, i) => (
        <div
          key={alert._id || alert.alertId || i}
          className={`alert-item fade-in ${alert.status === 'active' ? 'active' : ''}`}
          style={{ animationDelay: `${i * 0.05}s` }}
        >
          <div style={{ paddingTop: 2 }}>
            {LEVEL_ICONS[alert.riskLevel] || LEVEL_ICONS.MODERATE}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
              <span className={`risk-badge ${alert.riskLevel}`}>{alert.riskLevel}</span>
              <Link
                to={`/district/${alert.districtId?._id || alert.districtId}`}
                style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', textDecoration: 'none' }}
              >
                {alert.districtName}
              </Link>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                {alert.triggeredAt
                  ? formatDistanceToNow(new Date(alert.triggeredAt), { addSuffix: true })
                  : '—'}
              </span>
            </div>
            {!compact && (
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>
                {alert.message}
              </p>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Score: <strong style={{ color: 'var(--text-primary)' }}>{alert.riskScore?.toFixed(0)}/100</strong>
              </span>
              <span style={{
                fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 4,
                background: alert.status === 'active' ? 'var(--risk-critical-bg)' : 'var(--bg-elevated)',
                color: alert.status === 'active' ? 'var(--risk-critical)' : 'var(--text-muted)',
                textTransform: 'uppercase',
              }}>
                {alert.status}
              </span>
              {onAcknowledge && alert.status === 'active' && (
                <button
                  className="btn btn-ghost"
                  style={{ padding: '2px 8px', fontSize: 11, marginLeft: 'auto' }}
                  onClick={() => onAcknowledge(alert._id)}
                >
                  Acknowledge
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
