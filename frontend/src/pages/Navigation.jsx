import { Compass } from 'lucide-react';

export default function Navigation() {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center px-4">
      <Compass className="text-emerald-500 mb-4" size={36} />
      <h2 className="text-2xl font-bold text-white mb-2">Navigation</h2>
      <p className="text-slate-400 max-w-md">
        Turn-by-turn navigation between waypoints. Plot routes and navigate in real-time.
      </p>
    </div>
  );
}
