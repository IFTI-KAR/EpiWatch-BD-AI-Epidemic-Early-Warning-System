import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Users, TrendingUp } from 'lucide-react';
import Topbar from '../components/Layout/Topbar';
import RiskTrendChart from '../components/Dashboard/RiskTrendChart';
import api from '../services/api';

export default function DistrictPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/districts/${id}/risk`)
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="main-content">
        <Topbar title="District Detail" />
        <div className="loading-screen"><div className="spinner" /></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="main-content">
        <Topbar title="District Detail" />
        <div className="page-content">
          <div style={{ color: 'var(--text-muted)' }}>District not found.</div>
        </div>
      </div>
    );
  }

  const { district, history } = data;
  const latest = history?.[0];

  const RISK_COLORS = {
    LOW:      'var(--risk-low)',
    MODERATE: 'var(--risk-moderate)',
    HIGH:     'var(--risk-high)',
    CRITICAL: 'var(--risk-critical)',
  };
  const rColor = RISK_COLORS[district.riskLevel] || 'var(--brand-primary)';

  return (
    <div className="main-content">
      <Topbar title={`${district.name} District`} />
      <div className="page-content">
        <Link to="/" className="btn btn-ghost" style={{ marginBottom: 20, display: 'inline-flex' }}>
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>

        {/* Hero header */}
        <div className="card fade-in" style={{ marginBottom: 20, background: `linear-gradient(135deg, var(--bg-card), var(--bg-elevated))` }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
            <div style={{
              width: 80, height: 80, borderRadius: 16,
              background: `radial-gradient(circle, ${rColor}22, transparent)`,
              border: `2px solid ${rColor}44`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0
            }}>
              <span style={{ fontSize: 28, fontWeight: 800, color: rColor }}>
                {district.currentRiskScore?.toFixed(0) ?? '—'}
              </span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                <h1 style={{ fontFamily: 'Space Grotesk', fontSize: 24, fontWeight: 700 }}>{district.name}</h1>
                <span style={{ fontSize: 16, color: 'var(--text-secondary)' }}>{district.nameBn}</span>
                <span className={`risk-badge ${district.riskLevel}`}>{district.riskLevel}</span>
              </div>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} /> {district.division} Division
                </span>
                {district.population && (
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Users size={13} /> {district.population.toLocaleString()} people
                  </span>
                )}
                {district.area_km2 && (
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {district.area_km2.toLocaleString()} km²
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* Chart */}
          <div className="card fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="card-title">30-Day Risk Score Trend</div>
            <RiskTrendChart history={history} height={260} />
          </div>

          {/* Latest assessment inputs */}
          <div className="card fade-in" style={{ animationDelay: '0.15s' }}>
            <div className="card-title">Latest Environmental Inputs</div>
            {latest?.inputs ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Temperature',   value: `${latest.inputs.avg_temp?.toFixed(1)} °C`,  icon: '🌡️' },
                  { label: 'Rainfall',      value: `${latest.inputs.rainfall_mm?.toFixed(1)} mm`, icon: '🌧️' },
                  { label: 'Water Level',   value: `${latest.inputs.water_level_m?.toFixed(2)} m`, icon: '🌊' },
                  { label: 'Humidity',      value: `${latest.inputs.humidity?.toFixed(1)} %`,   icon: '💧' },
                  { label: 'Month',         value: new Date(0, latest.inputs.month - 1).toLocaleString('default', { month: 'long' }), icon: '📅' },
                ].map(({ label, value, icon }) => (
                  <div key={label} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '8px 12px', borderRadius: 8, background: 'var(--bg-elevated)'
                  }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{icon} {label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{value}</span>
                  </div>
                ))}
                <div style={{ marginTop: 6, padding: '8px 12px', borderRadius: 8, background: 'var(--brand-glow)', border: '1px solid rgba(0,212,255,0.2)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>AI Risk Score</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: rColor }}>{district.currentRiskScore?.toFixed(1)}<span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)' }}>/100</span></div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Source: {latest.source || 'AI prediction'}</div>
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No assessment data available.</div>
            )}
          </div>
        </div>

        {/* History table */}
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-title">Risk Assessment History (Last 30 Days)</div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Risk Score</th>
                  <th>Level</th>
                  <th>Temp (°C)</th>
                  <th>Rainfall (mm)</th>
                  <th>Water Level (m)</th>
                  <th>Humidity (%)</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 30).map((h, i) => (
                  <tr key={h._id || i}>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {new Date(h.date).toLocaleDateString('en-BD', { day: 'numeric', month: 'short' })}
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, color: RISK_COLORS[h.riskLevel] || 'var(--brand-primary)' }}>
                        {h.riskScore?.toFixed(1)}
                      </span>
                    </td>
                    <td><span className={`risk-badge ${h.riskLevel}`}>{h.riskLevel}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{h.inputs?.avg_temp?.toFixed(1) ?? '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{h.inputs?.rainfall_mm?.toFixed(1) ?? '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{h.inputs?.water_level_m?.toFixed(2) ?? '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{h.inputs?.humidity?.toFixed(1) ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
