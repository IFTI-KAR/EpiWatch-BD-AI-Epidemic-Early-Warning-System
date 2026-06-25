import { useState, useEffect } from 'react';
import Topbar from '../components/Layout/Topbar';
import HospitalCapacity from '../components/Hospital/HospitalCapacity';
import api from '../services/api';
import { Search } from 'lucide-react';

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');

  useEffect(() => {
    Promise.all([api.get('/hospitals'), api.get('/districts')])
      .then(([hRes, dRes]) => {
        setHospitals(hRes.data);
        setDistricts(dRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = hospitals.filter((h) => {
    const matchSearch = !search || h.name.toLowerCase().includes(search.toLowerCase()) || h.districtName?.toLowerCase().includes(search.toLowerCase());
    const matchDistrict = !districtFilter || h.districtId?._id === districtFilter || h.districtId === districtFilter;
    return matchSearch && matchDistrict;
  });

  return (
    <div className="main-content">
      <Topbar title="Hospital Capacity Dashboard" />
      <div className="page-content">
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input"
              placeholder="Search hospitals or districts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 34 }}
            />
          </div>
          <select
            className="input"
            style={{ width: 200, background: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
          >
            <option value="">All Districts</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div className="card">
          <div className="card-title">🏥 Hospital Capacity — {filtered.length} Facilities</div>
          {loading ? (
            <div className="loading-screen" style={{ height: 300 }}><div className="spinner" /></div>
          ) : (
            <HospitalCapacity hospitals={filtered} />
          )}
        </div>
      </div>
    </div>
  );
}
