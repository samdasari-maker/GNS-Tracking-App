import { Footprints } from 'lucide-react';

export default function Tracks() {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center px-4">
      <Footprints className="text-emerald-500 mb-4" size={36} />
      <h2 className="text-2xl font-bold text-white mb-2">Tracks</h2>
      <p className="text-slate-400 max-w-md">
        Recorded movement paths and historical track logs for all active units.
      </p>
    </div>
  );
}
