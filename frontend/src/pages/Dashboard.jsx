import { Activity } from 'lucide-react';
import { useSoldiers } from '../context/SoldierContext';
import SoldierCard from '../components/SoldierCard';
import LiveMap from '../components/LiveMap';

export default function Dashboard() {
  const { soldiersList } = useSoldiers();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="text-emerald-500" size={18} />
          <h2 className="font-bold tracking-widest text-sm sm:text-base">ACTIVE UNITS ({soldiersList.length})</h2>
        </div>
        <div className="space-y-3 overflow-y-auto pr-1 max-h-[35vh] lg:max-h-[calc(100vh-260px)]">
          {soldiersList.length === 0 && (
            <div className="text-slate-600 text-sm italic text-center mt-10">
              Awaiting hardware connection...
            </div>
          )}
          {soldiersList.map((soldier) => (
            <SoldierCard key={soldier.deviceId} soldier={soldier} />
          ))}
        </div>
      </div>
      <div className="lg:col-span-2 flex flex-col gap-4 sm:gap-6">
        <LiveMap />
      </div>
    </div>
  );
}
