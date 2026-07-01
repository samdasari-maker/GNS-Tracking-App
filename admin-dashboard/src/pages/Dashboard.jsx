import { Shield, Wifi, Battery, Activity, MapPin } from 'lucide-react';
import { useSoldiers } from '../context/SoldierContext';
import LiveMap from '../components/LiveMap';

export default function Dashboard() {
  const { list, onlineCount, isOnline, alerts, connected, soldiers } = useSoldiers();

  const lowBattery = list.filter((s) => (s?.diagnostics?.batteryPct ?? 100) <= 20);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg sm:text-2xl font-black tracking-widest text-white">GNS Tracking</h1>
        <div className={`flex items-center gap-2 text-xs ${connected ? 'text-emerald-500' : 'text-red-500'}`}>
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-red-500'} ${connected ? 'animate-pulse' : ''}`} />
          {connected ? 'LIVE' : 'DISCONNECTED'}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon={Shield} label="TOTAL UNITS" value={list.length} color="text-blue-500" />
        <StatCard icon={Wifi} label="ONLINE" value={onlineCount} color="text-emerald-500" />
        <StatCard icon={Battery} label="LOW BATTERY" value={lowBattery.length} color="text-red-500" />
        <StatCard icon={Activity} label="ALERTS" value={alerts.length} color="text-yellow-500" />
      </div>

      <LiveMap />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h2 className="font-bold tracking-widest text-sm mb-4">FIELD UNITS ({list.length})</h2>
          {list.length === 0 && <div className="text-slate-600 text-sm italic">No soldiers connected</div>}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {list.map((s) => {
              const online = isOnline(s);
              const bat = s?.diagnostics?.batteryPct;
              return (
                <div key={s.deviceId} className={`flex items-center justify-between p-3 rounded-lg border ${online ? 'border-emerald-600/30 bg-slate-800/50' : 'border-red-600/30 bg-red-950/20'}`}>
                  <div className="flex items-center gap-3">
                    <MapPin className={online ? 'text-emerald-500' : 'text-red-500'} size={16} />
                    <div>
                      <div className="font-bold text-sm">{s.deviceId}</div>
                      <div className="text-xs text-slate-500">
                        {s?.telemetry?.lat?.toFixed(4) ?? '--'}, {s?.telemetry?.lon?.toFixed(4) ?? '--'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className={bat <= 20 ? 'text-red-500' : bat <= 50 ? 'text-yellow-500' : 'text-emerald-500'}>
                      {bat ?? '--'}%
                    </span>
                    <span className={online ? 'text-emerald-500' : 'text-red-500'}>
                      {online ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h2 className="font-bold tracking-widest text-sm mb-4">LIVE ALERTS</h2>
          {alerts.length === 0 && <div className="text-slate-600 text-sm italic">No alerts</div>}
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {[...alerts].reverse().slice(0, 20).map((a) => (
              <div key={a.id} className="text-xs text-slate-400 font-mono">
                [{new Date(a.timestamp ?? Date.now()).toLocaleTimeString()}] {a.deviceId || 'SYSTEM'}: {a.message}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
      <div className="flex items-center gap-3">
        <Icon className={color} size={24} />
        <div>
          <div className="text-2xl font-black text-white">{value}</div>
          <div className="text-[10px] text-slate-500 tracking-widest">{label}</div>
        </div>
      </div>
    </div>
  );
}
