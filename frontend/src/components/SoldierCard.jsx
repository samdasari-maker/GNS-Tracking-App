import { useSoldiers } from '../context/SoldierContext';

export default function SoldierCard({ soldier }) {
  const { isOnline } = useSoldiers();
  const online = isOnline(soldier);

  return (
    <div
      className={`rounded-lg p-3 sm:p-4 border ${
        online ? 'border-emerald-500 bg-slate-950' : 'border-red-500 bg-red-950/20'
      }`}
    >
      <div className="flex justify-between items-center">
        <span className="font-bold text-emerald-400 text-sm sm:text-base">{soldier.deviceId}</span>
        <span className={`font-bold text-xs ${online ? 'text-green-500' : 'text-red-500'}`}>
          {online ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>
      <div className="mt-2 sm:mt-3 text-xs sm:text-sm space-y-0.5 sm:space-y-1">
        <p className="truncate">LAT : {soldier.telemetry?.lat?.toFixed?.(6) ?? soldier.telemetry?.lat ?? 'N/A'}</p>
        <p className="truncate">LON : {soldier.telemetry?.lon?.toFixed?.(6) ?? soldier.telemetry?.lon ?? 'N/A'}</p>
        <p className={online ? 'text-green-500' : 'text-red-500'}>
          STATUS : {online ? 'LINK ACTIVE' : 'NO SIGNAL'}
        </p>
        <p className="text-slate-500 text-[10px] sm:text-xs">
          LAST UPDATE : {soldier.lastSeen ? new Date(soldier.lastSeen).toLocaleTimeString() : 'N/A'}
        </p>
      </div>
    </div>
  );
}
