import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Map as MapIcon } from 'lucide-react';
import { useSoldiers } from '../context/SoldierContext';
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

export default function LiveMap() {
  const { soldiersList, onlineCount, isOnline, mapPoints, tick } = useSoldiers();
  const defaultCenter = MAP_CONFIG.defaultCenter;

  return (
    <div className="bg-white border border-slate-300 rounded-xl overflow-hidden shadow-xl">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-100 border-b border-slate-300">
        <div className="flex items-center gap-2">
          <MapIcon className="text-slate-700 w-4 h-4" />
          <h2 className="font-bold tracking-widest text-slate-800 text-sm">LIVE MAP</h2>
        </div>
        <div className="text-[11px] text-slate-600 flex items-center gap-4">
          <span>OpenStreetMap feed</span>
          <span className="text-emerald-600">
            ONLINE {onlineCount}/{soldiersList.length}
          </span>
        </div>
      </div>
      <div className="relative">
        <MapContainer
          center={defaultCenter}
          zoom={15}
          scrollWheelZoom={true}
          preferCanvas={true}
          style={{ height: 'clamp(250px, 40vh, 650px)', width: '100%', background: '#f8fafc' }}
        >
          <TileLayer
            attribution={MAP_CONFIG.tileAttribution}
            url={MAP_CONFIG.tileUrl}
          />
          <MapAutoFit points={mapPoints} />
          {soldiersList.map((soldier) => {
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
        <div className="hidden sm:block absolute top-4 left-4 z-[500] bg-white/90 border border-emerald-500/25 rounded-lg px-3 py-2 text-xs backdrop-blur-sm shadow-md">
          <div className="text-emerald-700 font-bold tracking-widest mb-1">TACTICAL LAYER</div>
          <div className="text-slate-700">Realtime soldier positions</div>
        </div>
        <div className="absolute top-2 sm:top-4 right-2 sm:right-4 z-[500] bg-white/90 border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs backdrop-blur-sm shadow-md">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
            <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-emerald-500" />
            <span className="text-slate-700">ONLINE</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-red-500" />
            <span className="text-slate-700">OFFLINE</span>
          </div>
        </div>
        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 z-[500] bg-white/90 border border-slate-300 rounded-lg px-2 sm:px-3 py-1 sm:py-2 text-[10px] sm:text-[11px] text-slate-700 backdrop-blur-sm shadow-md">
          GRID REF : 17.4225, 78.4535
        </div>
        <div className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 z-[500] bg-white/90 border border-slate-300 rounded-lg px-2 sm:px-3 py-1 sm:py-2 text-[10px] sm:text-[11px] text-slate-700 backdrop-blur-sm shadow-md">
          {tick % 2 === 0 ? 'LIVE' : 'TRACKING'}
        </div>
      </div>
    </div>
  );
}
