import { AlertTriangle, TrendingUp, Shield, Activity } from 'lucide-react';

export default function RiskSummaryCards({ districts = [], activeAlerts = [] }) {
  const total = districts.length;
  const critical = districts.filter((d) => d.riskLevel === 'CRITICAL').length;
  const high     = districts.filter((d) => d.riskLevel === 'HIGH').length;
  const avgScore = total
    ? (districts.reduce((s, d) => s + (d.currentRiskScore || 0), 0) / total).toFixed(1)
    : '—';
  const highestRisk = districts.reduce((m, d) => (!m || d.currentRiskScore > m.currentRiskScore) ? d : m, null);

  return (
    <div className="stat-grid">
      <div className="stat-card fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="stat-label">Districts Monitored</div>
          <Shield size={18} color="var(--brand-primary)" />
        </div>
        <div className="stat-value">{total}</div>
        <div className="stat-sub">All 64 Bangladesh districts</div>
      </div>

      <div className="stat-card fade-in" style={{ animationDelay: '0.05s' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="stat-label">Avg Risk Score</div>
          <Activity size={18} color="var(--brand-primary)" />
        </div>
        <div className="stat-value" style={{ color: avgScore >= 50 ? 'var(--risk-high)' : 'var(--brand-primary)' }}>
          {avgScore}
        </div>
        <div className="stat-sub">National average /100</div>
      </div>

      <div className="stat-card fade-in" style={{ animationDelay: '0.10s', borderColor: critical > 0 ? 'rgba(239,68,68,0.3)' : undefined }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="stat-label">Critical Districts</div>
          <AlertTriangle size={18} color={critical > 0 ? 'var(--risk-critical)' : 'var(--text-muted)'} />
        </div>
        <div className="stat-value" style={{ color: critical > 0 ? 'var(--risk-critical)' : 'var(--text-primary)' }}>
          {critical}
        </div>
        <div className="stat-sub">{high} HIGH + {critical} CRITICAL</div>
      </div>

      <div className="stat-card fade-in" style={{ animationDelay: '0.15s' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="stat-label">Active Alerts</div>
          <TrendingUp size={18} color={activeAlerts.length > 0 ? 'var(--risk-critical)' : 'var(--text-muted)'} />
        </div>
        <div className="stat-value" style={{ color: activeAlerts.length > 0 ? 'var(--risk-critical)' : 'var(--brand-primary)' }}>
          {activeAlerts.length}
        </div>
        <div className="stat-sub">
          {highestRisk ? `Highest: ${highestRisk.name} (${highestRisk.currentRiskScore?.toFixed(0)})` : 'No critical alerts'}
        </div>
      </div>
    </div>
  );
}
