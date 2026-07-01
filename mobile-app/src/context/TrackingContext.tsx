import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { getSocket } from '@/services/socket';

interface Telemetry {
  lat: number;
  lon: number;
}

interface Diagnostics {
  batteryPct: number;
}

interface SoldierData {
  deviceId: string;
  telemetry?: Telemetry;
  diagnostics?: Diagnostics;
  status: string;
  lastSeen: number;
}

interface TrackingContextValue {
  deviceId: string;
  setDeviceId: (id: string) => void;
  soldier: SoldierData | null;
  connected: boolean;
  logs: string[];
}

const TrackingContext = createContext<TrackingContextValue | null>(null);

export function TrackingProvider({ children }: { children: ReactNode }) {
  const [deviceId, setDeviceId] = useState('');
  const [soldier, setSoldier] = useState<SoldierData | null>(null);
  const [connected, setConnected] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const socket = getSocket();
    socket.connect();

    socket.on('connect', () => {
      setConnected(true);
      pushLog('Connected to base camp');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      pushLog('Disconnected from base camp');
    });

    socket.on('current_soldiers', (data: Record<string, SoldierData>) => {
      if (deviceId && data[deviceId]) {
        setSoldier(data[deviceId]);
      }
    });

    socket.on('live_location_update', (data: SoldierData) => {
      if (!deviceId || data.deviceId === deviceId) {
        setSoldier(data);
      }
    });

    return () => {
      socket.disconnect();
      socket.off('connect');
      socket.off('disconnect');
      socket.off('current_soldiers');
      socket.off('live_location_update');
    };
  }, [deviceId]);

  const pushLog = useCallback((msg: string) => {
    const ts = new Date().toLocaleTimeString();
    setLogs((prev) => [`[${ts}] ${msg}`, ...prev].slice(0, 30));
  }, []);

  return (
    <TrackingContext.Provider value={{ deviceId, setDeviceId, soldier, connected, logs }}>
      {children}
    </TrackingContext.Provider>
  );
}

export function useTracking() {
  const ctx = useContext(TrackingContext);
  if (!ctx) throw new Error('useTracking must be used within TrackingProvider');
  return ctx;
}
