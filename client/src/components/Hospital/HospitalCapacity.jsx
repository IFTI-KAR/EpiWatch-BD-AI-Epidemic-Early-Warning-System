import { Hospital, TrendingUp } from 'lucide-react';

function CapacityBar({ used, total, color }) {
  const pct = total > 0 ? Math.round((used / total) * 100) : 0;
  const barColor = pct >= 85 ? 'var(--risk-critical)'
    : pct >= 70 ? 'var(--risk-high)'
    : pct >= 50 ? 'var(--risk-moderate)'
    : 'var(--risk-low)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div className="progress-bar" style={{ flex: 1 }}>
        <div className="progress-fill" style={{ width: `${pct}%`, background: barColor }} />
      </div>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 32, textAlign: 'right' }}>{pct}%</span>
    </div>
  );
}

export default function HospitalCapacity({ hospitals = [] }) {
  if (!hospitals.length) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
        <Hospital size={28} style={{ margin: '0 auto 8px' }} />
        <div>No hospital data</div>
      </div>
    );
  }

  const totalBeds     = hospitals.reduce((s, h) => s + h.capacityTotal, 0);
  const availBeds     = hospitals.reduce((s, h) => s + h.capacityAvailable, 0);
  const utilizationPct = totalBeds > 0 ? Math.round(((totalBeds - availBeds) / totalBeds) * 100) : 0;

  return (
    <div>
      {/* Summary row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        {[
          { label: 'Total Beds', value: totalBeds.toLocaleString() },
          { label: 'Available', value: availBeds.toLocaleString(), color: 'var(--risk-low)' },
          { label: 'Utilization', value: `${utilizationPct}%`, color: utilizationPct >= 80 ? 'var(--risk-critical)' : 'var(--risk-moderate)' }
        ].map(({ label, value, color }) => (
          <div key={label} style={{ flex: 1, textAlign: 'center', padding: '10px 8px', background: 'var(--bg-elevated)', borderRadius: 8 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: color || 'var(--text-primary)' }}>{value}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Hospital list */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Hospital</th>
              <th>District</th>
              <th>Beds</th>
              <th>Capacity Used</th>
            </tr>
          </thead>
          <tbody>
            {hospitals.slice(0, 12).map((h, i) => {
              const used = h.capacityTotal - h.capacityAvailable;
              return (
                <tr key={h._id || i}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{h.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{h.type}</div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{h.districtName}</td>
                  <td>
                    <span style={{ color: 'var(--risk-low)' }}>{h.capacityAvailable}</span>
                    <span style={{ color: 'var(--text-muted)' }}>/{h.capacityTotal}</span>
                  </td>
                  <td style={{ minWidth: 120 }}>
                    <CapacityBar used={used} total={h.capacityTotal} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
