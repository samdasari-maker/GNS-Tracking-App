import { Map } from 'lucide-react';

export default function Routes() {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center px-4">
      <Map className="text-emerald-500 mb-4" size={36} />
      <h2 className="text-2xl font-bold text-white mb-2">Routes</h2>
      <p className="text-slate-400 max-w-md">
        Create and manage patrol routes by chaining waypoints together.
      </p>
    </div>
  );
}
