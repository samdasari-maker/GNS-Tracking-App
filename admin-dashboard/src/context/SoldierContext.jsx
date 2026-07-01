import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

const SoldierContext = createContext(null);

export function SoldierProvider({ children }) {
  const [soldiers, setSoldiers] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    socket.connect();

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('current_soldiers', (data) => {
      const next = {};
      if (data && typeof data === 'object') {
        Object.entries(data).forEach(([deviceId, soldier]) => {
          next[deviceId] = { ...soldier, deviceId, lastSeen: soldier.lastSeen ?? Date.now() };
        });
      }
      setSoldiers(next);
    });

    socket.on('live_location_update', (data) => {
      setSoldiers((prev) => ({
        ...prev,
        [data.deviceId]: {
          ...prev[data.deviceId],
          ...data,
          deviceId: data.deviceId,
          lastSeen: Date.now(),
          status: data.status ?? 'ONLINE',
        },
      }));
    });

    socket.on('device_offline', (data) => {
      setSoldiers((prev) => ({
        ...prev,
        [data.deviceId]: {
          ...prev[data.deviceId],
          deviceId: data.deviceId,
          status: 'OFFLINE',
          lastSeen: prev[data.deviceId]?.lastSeen ?? Date.now(),
        },
      }));
    });

    return () => {
      socket.disconnect();
      socket.off('connect');
      socket.off('disconnect');
      socket.off('current_soldiers');
      socket.off('live_location_update');
      socket.off('device_offline');
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setTick((v) => v + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  function isOnline(soldier) {
    if (!soldier) return false;
    if (soldier.status === 'OFFLINE') return false;
    if (!soldier.lastSeen) return soldier.status === 'ONLINE';
    return Date.now() - soldier.lastSeen < 15000;
  }

  const list = useMemo(() => Object.values(soldiers), [soldiers]);
  const onlineCount = useMemo(() => list.filter((s) => isOnline(s)).length, [list]);
  const mapPoints = useMemo(
    () =>
      list
        .filter((s) => Number.isFinite(s?.telemetry?.lat) && Number.isFinite(s?.telemetry?.lon))
        .map((s) => [s.telemetry.lat, s.telemetry.lon]),
    [list]
  );

  const value = useMemo(
    () => ({ soldiers, list, alerts, connected, tick, onlineCount, mapPoints, isOnline }),
    [soldiers, list, alerts, connected, tick, onlineCount, mapPoints]
  );

  return <SoldierContext.Provider value={value}>{children}</SoldierContext.Provider>;
}

export function useSoldiers() {
  const ctx = useContext(SoldierContext);
  if (!ctx) throw new Error('useSoldiers must be used within SoldierProvider');
  return ctx;
}
