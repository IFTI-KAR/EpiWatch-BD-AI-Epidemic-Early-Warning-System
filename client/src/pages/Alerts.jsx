import { useState, useEffect, useCallback } from 'react';
import Topbar from '../components/Layout/Topbar';
import AlertFeed from '../components/Alerts/AlertFeed';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Filter } from 'lucide-react';

const STATUS_FILTERS = ['all', 'active', 'acknowledged', 'resolved'];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (filter !== 'all') params.status = filter;
      const { data } = await api.get('/alerts', { params });
      setAlerts(data.alerts || data);
      setTotal(data.total || (data.alerts || data).length);
    } catch (err) {
      toast.error('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  const handleAcknowledge = async (id) => {
    try {
      await api.patch(`/alerts/${id}/acknowledge`);
      toast.success('Alert acknowledged');
      fetchAlerts();
    } catch {
      toast.error('Failed to acknowledge (login required)');
    }
  };

  return (
    <div className="main-content">
      <Topbar title="Alert Management" />
      <div className="page-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontFamily: 'Space Grotesk', fontSize: 20, fontWeight: 700, marginBottom: 4 }}>
              Alert History
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {total} alert{total !== 1 ? 's' : ''} total
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Filter size={14} color="var(--text-muted)" />
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                className={`btn ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '5px 12px', fontSize: 12, textTransform: 'capitalize' }}
                onClick={() => setFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          {loading ? (
            <div className="loading-screen" style={{ height: 200 }}><div className="spinner" /></div>
          ) : (
            <AlertFeed alerts={alerts} onAcknowledge={handleAcknowledge} />
          )}
        </div>
      </div>
    </div>
  );
}
