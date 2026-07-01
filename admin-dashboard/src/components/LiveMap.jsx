import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MAP_CONFIG } from '../config/map';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions(MAP_CONFIG.markerIcons);

function MapAutoFit({ points }) {
  const map = useMap();
  useEffect(() => {
    const valid = points.filter(
      (p) => Array.isArray(p) && p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])
    );
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.setView(valid[0], 17, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(valid);
    map.fitBounds(bounds.pad(0.25), { animate: true });
  }, [map, points]);
  return null;
}

function createSoldierIcon(isOnline) {
  const ringColor = isOnline ? '#10b981' : '#ef4444';
  const dotColor = isOnline ? '#10b981' : '#ef4444';

  return L.divIcon({
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -18],
    html: `
      <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
        <div style="position:absolute;width:44px;height:44px;border-radius:9999px;background:${ringColor}22;border:1px solid ${ringColor}66;box-shadow:0 0 18px ${ringColor}55;animation:pulse 1.4s infinite;"></div>
        <div style="position:absolute;top:-12px;font-size:10px;font-weight:700;color:${ringColor};background:#020617;border:1px solid ${ringColor};padding:2px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 0 10px rgba(0,0,0,.35);">
          ${isOnline ? 'ONLINE' : 'OFFLINE'}
        </div>
        <div style="position:relative;width:14px;height:14px;border-radius:9999px;background:${dotColor};border:2px solid white;box-shadow:0 0 16px ${dotColor}cc;"></div>
      </div>
      <style>
        @keyframes pulse {
          0% { transform: scale(0.82); opacity: 0.55; }
          50% { transform: scale(1.05); opacity: 0.9; }
          100% { transform: scale(0.82); opacity: 0.55; }
        }
      </style>
    `,
  });
}

import { useSoldiers } from '../context/SoldierContext';

export default function LiveMap() {
  const { list, onlineCount, isOnline, mapPoints, tick } = useSoldiers();
  const defaultCenter = MAP_CONFIG.defaultCenter;

  return (
    <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="font-bold tracking-widest text-white text-sm">LIVE MAP</h2>
        </div>
        <div className="text-[11px] text-slate-400 flex items-center gap-4">
          <span>Satellite feed</span>
          <span className="text-emerald-500">
            ONLINE {onlineCount}/{list.length}
          </span>
        </div>
      </div>
      <div className="relative">
        <MapContainer
          center={defaultCenter}
          zoom={15}
          scrollWheelZoom={true}
          preferCanvas={true}
          style={{ height: 'clamp(250px, 45vh, 500px)', width: '100%', background: '#0f172a' }}
        >
          <TileLayer
            attribution={MAP_CONFIG.tileAttribution}
            url={MAP_CONFIG.tileUrl}
          />
          <MapAutoFit points={mapPoints} />
          {list.map((soldier) => {
            if (!Number.isFinite(soldier?.telemetry?.lat) || !Number.isFinite(soldier?.telemetry?.lon))
              return null;
            const online = isOnline(soldier);
            return (
              <Marker
                key={soldier.deviceId}
                position={[soldier.telemetry.lat, soldier.telemetry.lon]}
                icon={createSoldierIcon(online)}
              >
                <Popup>
                  <div className="space-y-1">
                    <h3 className="font-bold">{soldier.deviceId}</h3>
                    <p><b>Status:</b> {online ? 'ONLINE' : 'OFFLINE'}</p>
                    <p><b>Latitude:</b> {soldier.telemetry.lat}</p>
                    <p><b>Longitude:</b> {soldier.telemetry.lon}</p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
        <div className="absolute top-4 left-4 z-[500] bg-slate-950/90 border border-emerald-600/25 rounded-lg px-3 py-2 text-xs backdrop-blur-sm shadow-md">
          <div className="text-emerald-400 font-bold tracking-widest mb-1">TACTICAL LAYER</div>
          <div className="text-slate-400">Realtime soldier positions</div>
        </div>
        <div className="absolute top-4 right-4 z-[500] bg-slate-950/90 border border-slate-700 rounded-lg px-3 py-2 text-xs backdrop-blur-sm shadow-md">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-slate-300">ONLINE</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-slate-300">OFFLINE</span>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 z-[500] bg-slate-950/90 border border-slate-700 rounded-lg px-3 py-2 text-[11px] text-slate-400 backdrop-blur-sm shadow-md">
          {tick % 2 === 0 ? 'LIVE' : 'TRACKING'}
        </div>
      </div>
    </div>
  );
}
