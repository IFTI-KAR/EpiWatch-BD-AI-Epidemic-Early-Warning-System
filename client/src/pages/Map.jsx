import { useState, useEffect } from 'react';
import Topbar from '../components/Layout/Topbar';
import DistrictMap from '../components/Map/DistrictMap';
import api from '../services/api';

export default function MapPage() {
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  useEffect(() => {
    api.get('/districts')
      .then((r) => setDistricts(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const riskCounts = {
    LOW:      districts.filter((d) => d.riskLevel === 'LOW').length,
    MODERATE: districts.filter((d) => d.riskLevel === 'MODERATE').length,
    HIGH:     districts.filter((d) => d.riskLevel === 'HIGH').length,
    CRITICAL: districts.filter((d) => d.riskLevel === 'CRITICAL').length,
  };

  return (
    <div className="main-content">
      <Topbar title="District Risk Map" />
      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
        {/* Legend */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
          {Object.entries(riskCounts).map(([level, count]) => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 8, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
              <span className={`risk-badge ${level}`}>{level}</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{count}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>districts</span>
            </div>
          ))}
        </div>

        {/* Full-screen map */}
        <div className="card" style={{ flex: 1, padding: 0, overflow: 'hidden', minHeight: 500 }}>
          {loading ? (
            <div className="loading-screen"><div className="spinner" /></div>
          ) : (
            <DistrictMap
              districts={districts}
              onDistrictClick={setSelectedDistrict}
              selectedId={selectedDistrict?._id}
            />
          )}
        </div>
      </div>
    </div>
  );
}
