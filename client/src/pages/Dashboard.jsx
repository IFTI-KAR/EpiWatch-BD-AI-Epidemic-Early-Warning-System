import { useState, useEffect } from 'react';
import Topbar from '../components/Layout/Topbar';
import RiskSummaryCards from '../components/Dashboard/RiskSummaryCards';
import DistrictMap from '../components/Map/DistrictMap';
import AlertFeed from '../components/Alerts/AlertFeed';
import NewsFeed from '../components/News/NewsFeed';
import { useAlerts } from '../context/AlertContext';
import api from '../services/api';

export default function Dashboard() {
  const [districts, setDistricts] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const { activeAlerts } = useAlerts();

  useEffect(() => {
    Promise.all([
      api.get('/districts'),
      api.get('/alerts?status=active&limit=5'),
    ])
      .then(([dRes, nRes]) => {
        setDistricts(dRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    api.get('/alerts').catch(console.error);

    // Fetch news separately
    fetch('/api/hospitals')
      .then(() => {}) // warm cache
      .catch(() => {});
  }, []);

  useEffect(() => {
    api.get('/alerts?limit=30')
      .then((r) => {/* stored via context */})
      .catch(() => {});
    // Fetch news articles
    api.get('/alerts?limit=5&status=active')
      .catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="main-content">
        <Topbar title="Dashboard" />
        <div className="loading-screen">
          <div className="spinner" />
          <span>Loading surveillance data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <Topbar title="National Surveillance Dashboard" />
      <div className="page-content">
        <RiskSummaryCards districts={districts} activeAlerts={activeAlerts} />

        <div className="dashboard-grid">
          {/* Map */}
          <div className="card map-area" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="card-title" style={{ marginBottom: 0 }}>Bangladesh District Risk Map</div>
            </div>
            <div style={{ height: 'calc(100% - 52px)', minHeight: 480 }}>
              <DistrictMap
                districts={districts}
                onDistrictClick={setSelectedDistrict}
                selectedId={selectedDistrict?._id}
              />
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, overflow: 'hidden' }}>
            {/* Active alerts panel */}
            <div className="card" style={{ flex: '0 0 auto' }}>
              <div className="card-title">🚨 Active Alerts</div>
              <AlertFeed alerts={activeAlerts.slice(0, 4)} compact />
            </div>

            {/* Top-risk districts */}
            <div className="card" style={{ flex: 1, overflow: 'auto' }}>
              <div className="card-title">⚠️ Highest Risk Districts</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {districts.slice(0, 8).map((d, i) => (
                  <div
                    key={d._id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 10px', borderRadius: 8,
                      background: 'var(--bg-elevated)',
                      cursor: 'pointer', transition: 'all 0.15s'
                    }}
                    onClick={() => setSelectedDistrict(d)}
                  >
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 18, textAlign: 'right' }}>
                      {i + 1}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{d.name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{d.division} Division</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--brand-primary)' }}>
                        {d.currentRiskScore?.toFixed(0)}
                      </div>
                      <span className={`risk-badge ${d.riskLevel}`}>{d.riskLevel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
