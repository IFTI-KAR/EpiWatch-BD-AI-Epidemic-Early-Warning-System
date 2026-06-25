import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';

const RISK_COLORS = {
  LOW:      { color: '#22d3ee', fill: 'rgba(34, 211, 238, 0.25)', radius: 12 },
  MODERATE: { color: '#f59e0b', fill: 'rgba(245, 158, 11, 0.28)', radius: 16 },
  HIGH:     { color: '#f97316', fill: 'rgba(249, 115, 22, 0.32)', radius: 20 },
  CRITICAL: { color: '#ef4444', fill: 'rgba(239, 68, 68, 0.38)', radius: 26 },
};

function RecenterOnData({ districts }) {
  const map = useMap();
  useEffect(() => {
    if (districts?.length) {
      map.setView([23.685, 90.356], 7);
    }
  }, [districts, map]);
  return null;
}

export default function DistrictMap({ districts = [], onDistrictClick, selectedId }) {
  const navigate = useNavigate();

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 480, borderRadius: 12, overflow: 'hidden' }}>
      <MapContainer
        center={[23.685, 90.356]}
        zoom={7}
        style={{ width: '100%', height: '100%' }}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
          maxZoom={18}
        />
        <RecenterOnData districts={districts} />

        {districts.map((d) => {
          const [lng, lat] = d.geoCentroid?.coordinates || [90.4, 23.7];
          const level = d.riskLevel || 'LOW';
          const style = RISK_COLORS[level] || RISK_COLORS.LOW;
          const isSelected = d._id === selectedId;

          return (
            <CircleMarker
              key={d._id}
              center={[lat, lng]}
              radius={isSelected ? style.radius + 4 : style.radius}
              pathOptions={{
                color: style.color,
                fillColor: style.fill,
                fillOpacity: 1,
                weight: isSelected ? 3 : 1.5,
                opacity: 1,
              }}
              eventHandlers={{
                click: () => {
                  onDistrictClick?.(d);
                  navigate(`/district/${d._id}`);
                }
              }}
            >
              <Popup>
                <div style={{ minWidth: 180 }}>
                  <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                    {d.name}
                    <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 6 }}>{d.nameBn}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className={`risk-badge ${level}`}>{level}</span>
                    <span style={{ fontSize: 20, fontWeight: 700, color: style.color }}>
                      {d.currentRiskScore?.toFixed(0) ?? '—'}
                    </span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>/100</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{d.division} Division</div>
                  <button
                    style={{
                      marginTop: 8, padding: '5px 12px',
                      background: 'linear-gradient(135deg, #00d4ff, #0ea5e9)',
                      color: '#000', border: 'none', borderRadius: 6,
                      fontSize: 11, fontWeight: 700, cursor: 'pointer', width: '100%'
                    }}
                    onClick={() => navigate(`/district/${d._id}`)}
                  >
                    View Details →
                  </button>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
