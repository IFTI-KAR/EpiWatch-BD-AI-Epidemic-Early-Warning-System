import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';
import toast from 'react-hot-toast';

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActiveAlerts = useCallback(async () => {
    try {
      const { data } = await api.get('/alerts/active');
      setActiveAlerts(data);
    } catch {
      // silently fail — seeded data still visible
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveAlerts();

    // Real-time socket for live alert push
    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const socket = io(socketUrl, { path: '/socket.io', transports: ['websocket', 'polling'] });

    socket.on('new-alert', (alert) => {
      setActiveAlerts((prev) => [alert, ...prev]);
      toast.error(`🚨 ${alert.riskLevel}: ${alert.districtName}`, {
        duration: 6000,
        style: { background: '#1a0a0a', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }
      });
    });

    return () => socket.disconnect();
  }, [fetchActiveAlerts]);

  return (
    <AlertContext.Provider value={{ activeAlerts, loading, refetch: fetchActiveAlerts }}>
      {children}
    </AlertContext.Provider>
  );
}

export const useAlerts = () => useContext(AlertContext);
